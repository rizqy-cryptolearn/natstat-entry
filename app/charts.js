// SVG charts, built as strings. Each lays out in a fixed viewBox and scales with its column, so it stays inside its
// card at any width. X comes from the rows (evenly spaced, or by year when `year` is set); Y comes from the tick
// range, extended by whole ticks when a value runs past it, so no point sits on the plot edge. Each chart has a
// readout under it, filled on hover, focus or click, and a light marker on the point being read.

const H = 240;
const M = { top: 20, right: 16, bottom: 34, left: 54 };
const W = 600;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const point = (x, y) => `${(Math.round(x * 10) / 10).toFixed(1)},${(Math.round(y * 10) / 10).toFixed(1)}`;

// The plot area shared by the chart types, with row→x and value→y mappers.
function frame(rows) {
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const dx = plotW / rows.length;
  return {
    plotW,
    plotH,
    x: (i) => M.left + dx * (i + 0.5),
    set y(ticks) {
      const lo = ticks[0];
      const hi = ticks.at(-1);
      this.at = (v) => M.top + plotH - ((v - lo) / (hi - lo)) * plotH;
    },
  };
}

// Tick values covering every value in a series, continuation of its own step beyond the last tick when needed.
function tickRange(ticks, values) {
  const lo = ticks[0];
  const hi = ticks.at(-1);
  const step = (hi - lo) / Math.max(1, ticks.length - 1);
  const out = [...ticks];
  const top = Math.ceil((Math.max(...values) - hi) / step) * step + hi;
  const bottom = Math.min(lo, Math.floor((Math.min(...values) - lo) / step) * step + lo);
  for (let t = hi + step; t <= top + step / 1e6; t += step) out.push(t);
  for (let t = lo - step; t >= bottom - step / 1e6; t -= step) out.unshift(t);
  return out;
}

function readout(label, form) {
  return `<p class="readout" data-label="${esc(label)}" data-form="${esc(form)}">Hover, focus or click for a value.</p>`;
}

function dots(rows, x, yv, every = 2) {
  return rows
    .map((r, i) => `<circle class="hit" cx="${x(i)}" cy="${yv(r)}" r="11" data-i="${i}" tabindex="0"/>
${i % every === 0 || i === rows.length - 1 ? `<circle class="dot" cx="${x(i)}" cy="${yv(r)}" r="3.2"/>` : ''}`)
    .join('');
}

// A line and area chart. `year` places points and labels by year; `shades` tints chosen spans.
export function lineChart({ form, rows, y, label, ticks, xTicks = [], shades = [], axis }) {
  ticks = tickRange(ticks, rows.map((r) => r[y]));
  const f = frame(rows);
  f.y = ticks;
  const base = H - M.bottom;
  const path = rows.map((r, i) => `${i ? 'L' : 'M'}${point(f.x(i), f.at(r[y]))}`).join(' ');
  const grid = ticks
    .map((t) => `<line class="grid" x1="${M.left}" x2="${W - M.right}" y1="${f.at(t)}" y2="${f.at(t)}"/><text class="ax" x="${M.left - 8}" y="${f.at(t) + 4}" text-anchor="end">${esc(axis(t))}</text>`)
    .join('');
  const marks = xTicks
    .map((t, i) => {
      // Place the label under the row whose year it names; fall back to the
      // evenly-spaced slot only for rows that carry no year.
      let k = rows.findIndex((r) => r.year === t);
      if (k < 0) k = Math.round((i + 1) * (rows.length / (xTicks.length + 1))) - (i === xTicks.length - 1 && rows.length < 6 ? 1 : 0);
      const r = rows[Math.min(rows.length - 1, Math.max(0, k))];
      return `<line class="grid" x1="${f.x(k)}" x2="${f.x(k)}" y1="${M.top}" y2="${base}"/><text class="ax" x="${f.x(k)}" y="${base + 20}" text-anchor="middle">${esc(String(t))}</text>${r ? '' : ''}`;
    })
    .join('');
  // A shade covers whole years: from the left edge of row a's cell to the
  // right edge of row b's cell (points sit mid-cell).
  const dx = f.plotW / rows.length;
  const shade = shades
    .map(([a, b]) => `<rect class="shade" x="${f.x(a) - dx / 2}" y="${M.top}" width="${f.x(b) - f.x(a) + dx}" height="${f.plotH}"/>`)
    .join('');
  return `<div class="chart" data-chart>${svg(`${grid}${marks}${shade}<polygon class="area" points="${point(f.x(0), base)} ${rows.map((r, i) => point(f.x(i), f.at(r[y]))).join(' ')} ${point(f.x(rows.length - 1), base)}"/><path class="line" d="${path}"/>${dots(rows, f.x, (r) => f.at(r[y]))}`, label)}${readout(label, form)}</div>`;
}

// Vertical bars over a zero line, each labelled on the axis. `dash` underlines the label of a census year.
export function bars({ form, rows, x, y, label, ticks, dashAt = -1, axis, tip }) {
  ticks = tickRange(ticks, rows.map((r) => r[y]));
  const f = frame(rows);
  f.y = ticks;
  const zero = f.at(Math.min(ticks.at(-1), Math.max(ticks[0], 0)));
  const bw = Math.min(34, f.plotW / rows.length * 0.56);
  const grid = ticks
    .map((t) => `<line class="grid" x1="${M.left}" x2="${W - M.right}" y1="${f.at(t)}" y2="${f.at(t)}"/><text class="ax" x="${M.left - 8}" y="${f.at(t) + 4}" text-anchor="end">${esc(axis(t))}</text>`)
    .join('');
  const cols = rows
    .map((r, i) => {
      const v = f.at(r[y]);
      const top = Math.min(v, zero);
      return `<rect class="bar${r[y] < 0 ? ' neg' : ''}" x="${f.x(i) - bw / 2}" y="${top}" width="${bw}" height="${Math.abs(v - zero)}"/>
<circle class="hit" cx="${f.x(i)}" cy="${top + Math.abs(v - zero) / 2}" r="${Math.max(bw / 2, 11)}" data-i="${i}" tabindex="0"/>
<text class="ax${i === dashAt ? ' dash' : ''}" x="${f.x(i)}" y="${H - M.bottom + 20}" text-anchor="middle">${esc(String(x(r)))}</text>`;
    })
    .join('');
  return `<div class="chart" data-chart>${svg(`${grid}${cols}<line class="base" x1="${M.left}" x2="${W - M.right}" y1="${zero}" y2="${zero}"/>`, label)}${readout(label, form)}</div>`;
}

// Horizontal bars for a ranked list. `fact` renders a row's value and `sub` (optional) a second, smaller line under
// the name. The name column and the track are sized to the rows, so every value sits in the gap after its own bar and
// never over it: the track is cut short by the width of the value under the longest bar.
// Compact rows (workforce) carry the value inside the bar instead (`inBar`).
export function ranked({ form, rows, name, value, max, fact, label, sub, inBar = 0, chars = 26 }) {
  const h = rows.length * 25 + 10;
  const labelW = Math.max(56, Math.ceil(Math.max(...rows.map((r) => r[name].length)) * chars * 0.62) + 10);
  const textW = Math.max(...rows.map((r) => fact(r).length)) * 7.3;
  const trackW = Math.round(Math.min(W - labelW - 30 - 150, 260, W - labelW - 44 - textW));
  const end = labelW + 30 + trackW;
  const body = rows
    .map((r, i) => {
      const y = i * 25 + 3;
      const len = Math.max(2, (r[value] / max) * trackW);
      const text = `<text class="rv" x="${inBar ? labelW + 12 : end + 8}" y="${y + 15}" data-i="${i}" data-v="${r[value]}">${esc(fact(r))}</text>`;
      const bar = `<rect class="bar" x="${labelW + 30}" y="${y + 3}" width="${len}" height="14" rx="2"/>`;
      const label2 = sub
        ? `<text class="rl" x="0" y="${y + 15}">${esc(r[name])}</text><text class="rs" x="0" y="${y + 24.5}">${esc(sub(r))}</text>`
        : `<text class="rl" x="0" y="${y + 15}">${esc(r[name])}</text>`;
      return `${label2}
<g class="rowhit" data-i="${i}"><rect class="track" x="${labelW + 30}" y="${y + 3}" width="${trackW}" height="14" rx="2"/>${bar}${text}<circle class="hit" cx="${labelW + 30 + trackW / 2}" cy="${y + 10}" r="12.5" data-i="${i}" tabindex="0"/></g>`;
    })
    .join('');
  return `<div class="chart${inBar ? ' inbar' : ''}" data-chart>${svg(body, label, h)}${readout(label, form)}</div>`;
}

// A share of the whole, as one 12px rule in the palette's colours.
export function band(parts, label) {
  let x = 0;
  const segs = parts
    .map((p) => {
      const width = (p.share / 100) * W;
      const seg = `<rect x="${x.toFixed(1)}" y="0" width="${width.toFixed(1)}" height="12" style="fill:var(--s${p.tone})"/>`;
      x += width;
      return seg;
    })
    .join('');
  return `<svg class="band" viewBox="0 0 ${W} 12" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet" style="overflow:visible">${segs}</svg>`;
}

function svg(body, label, h = H) {
  return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet" style="overflow:visible">${body}</svg>`;
}
