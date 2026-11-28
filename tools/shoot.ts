// Development only: drives the Chromium on this machine over the DevTools protocol and writes screenshots/ from
// shots.json. `--screenshot=` is unreliable in this build, so each shot is captured with Page.captureScreenshot after
// the page has drawn (window.__shotReady) and the page is cut from a 390-wide phone to a 1280-wide desktop by
// Emulation.setDeviceMetricsOverride. `--probe` halves the width and writes drafts to /tmp for a quick look.
//
//   node tools/shoot.ts            full screenshots into screenshots/
//   node tools/shoot.ts --probe    half-size drafts into /tmp/natstat-probe/

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const chrome = '/opt/meta-chromium/chrome';
const here = new URL('..', import.meta.url).pathname;
const probe = process.argv.includes('--probe');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')).filter((s) => !only || s.file.startsWith(only));
const outDir = probe ? '/tmp/natstat-probe/' : join(here, 'screenshots/');
mkdirSync(outDir, { recursive: true });

// The WebGL domain policy builds of this Chromium insist on before they start.
const policy = '/tmp/natstat-policy.txt';
writeFileSync(policy, 'hatch-webgl-allowed-domains-v1\nexample.com\n');
const sha = createHash('sha256').update(readFileSync(policy)).digest('hex');

// The machine's egress proxy, so this Chromium can reach a loopback port the browser treats as another origin.
const proxy = new URL(process.env.HTTPS_PROXY ?? process.env.https_proxy ?? 'http://127.0.0.1:3128');
const port = process.env.NATSTAT_PORT ? Number(process.env.NATSTAT_PORT) : 8300 + Math.floor(Math.random() * 200);
const devtools = 9400 + Math.floor(Math.random() * 400);
const server = process.env.NATSTAT_PORT ? null : spawn(process.execPath, ['--no-warnings', 'tools/serve.ts', '--port', String(port)], { cwd: here, stdio: 'ignore' });
const browser = spawn(chrome, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=/tmp/natstat-profile-${devtools}`,
  `--hatch-webgl-allowed-domains-file=${policy}`, `--hatch-webgl-allowed-domains-sha256=${sha}`,
  '--window-size=1280,900', `--remote-debugging-port=${devtools}`, '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults', 'about:blank',
], { stdio: 'ignore' });

const wait = (ms) => {
  const { promise, resolve } = Promise.withResolvers();
  setTimeout(resolve, ms);
  return promise;
};

async function json(path) {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${devtools}${path}`);
      if (r.ok) return r.json();
    } catch {}
    await wait(100);
  }
  throw new Error(`devtools never answered ${path}`);
}

// A page target's protocol session: request ids up to the reply, events kept for whoever waits on them.
function session(ws) {
  const { promise, resolve } = Promise.withResolvers();
  const pending = new Map();
  let next = 1;
  const events = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id) pending.get(m.id)?.(m);
    else events.push(m);
  });
  ws.addEventListener('open', () => resolve());
  return {
    ready: promise,
    send: (method, params = {}) => {
      const id = next++;
      const { promise, resolve } = Promise.withResolvers();
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
      return promise;
    },
    until: async (method) => {
      for (let i = 0; i < 200; i++) {
        const at = events.findIndex((m) => m.method === method);
        if (at !== -1) return events.splice(at, 1)[0];
        await wait(50);
      }
      throw new Error(`no ${method} event`);
    },
  };
}

async function shoot({ file, path, viewport }) {
  const page = (await json('/json/list')).find((t) => t.type === 'page' && t.url === 'about:blank') ?? (await json('/json/list')).find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  const tab = session(ws);
  await tab.ready;
  const w = probe ? Math.round(viewport.width / 2) : viewport.width;
  await tab.send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 500 });
  await tab.send('Page.enable');
  const target = `http://127.0.0.1:${port}/${path}`;
  const nav = await tab.send('Page.navigate', { url: target });
  const loaded = await tab.until('Page.loadEventFired');
  console.log('nav', JSON.stringify(nav).slice(0, 200), JSON.stringify(loaded).slice(0, 160));
  for (let i = 0; i < 100; i++) {
    const r = await tab.send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
    if (r.result?.result?.value) break;
    await wait(50);
  }
  await wait(250);
  const title = await tab.send('Runtime.evaluate', { expression: 'document.title', returnByValue: true });
  const metrics = await tab.send('Runtime.evaluate', {
    expression: 'JSON.stringify({ h: Math.ceil(document.documentElement.getBoundingClientRect().height), w: document.documentElement.scrollWidth })',
    returnByValue: true,
  });
  const full = JSON.parse(metrics.result.result.value);
  // Capture the whole page, not just the viewport: getBoundingClientRect on
  // the document element returns the viewport height, which cut the charts
  // at the bottom of the cover and economy shots.
  const h = await tab.send('Runtime.evaluate', {
    expression: 'Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)',
    returnByValue: true,
  });
  const fullH = Math.ceil(h.result.result.value);
  await tab.send('Emulation.setDeviceMetricsOverride', { width: w, height: fullH, deviceScaleFactor: 1, mobile: w < 500 });
  await wait(200);
  const shot = await tab.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  const bytes = Buffer.from(shot.result.data, 'base64');
  writeFileSync(join(outDir, file), bytes);
  console.log(`${file} ${title.result.result.value} ${full.w}x${full.h} ${bytes.length} bytes`);
  ws.close();
}

try {
  await json('/json/version');
  // The static server needs a moment to start (Node parses the .ts first); wait until it answers before navigating, or every shot is an error page.
  for (let i = 0; i < 300; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/index.html`);
      if (r.ok) break;
    } catch {}
    if (i === 299) throw new Error('static server never answered');
    await wait(100);
  }
  for (const s of shots) await shoot(s);
} finally {
  browser.kill();
  server?.kill();
  rmSync(`/tmp/natstat-profile-${devtools}`, { recursive: true, force: true });
}
