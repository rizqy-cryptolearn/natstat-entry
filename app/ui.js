// Shared fragments: citations, page heads, figure blocks, footnotes, the about-the-data table and the chart readout.
// `fig` and `tog` carry the raw number so the unit toggle can reprint a rupiah figure without a re-render.

import { FORMS } from './data.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// A source line under a chart, figure or table: the publisher, the dataset code, the year, the licence.
export function src(owner, code, year) {
  const href = owner.startsWith('BPS') ? 'https://www.bps.go.id' : `https://data.worldbank.org/indicator/${code}`;
  return `<p class="srcline">Source: <a href="${href}" target="_blank" rel="noopener noreferrer"><b>${esc(owner)}</b></a>${code && !owner.startsWith('BPS') ? `, ${esc(code)}` : ''} &middot; ${esc(year)}</p>`;
}

export const wb = (code, year) => src('World Bank, World Development Indicators', code, year);
export const bps = (what, year) => src(what ? `BPS Statistics Indonesia, ${what}` : 'BPS Statistics Indonesia', '', year);

export function head(title, { lede, year = 2025, label = 'Latest release' }) {
  return `<div class="pagehead">
  <div><h1>${esc(title)}</h1><p class="lede">${lede}</p></div>
  <p class="yr">${esc(label)}<b>${year}</b></p>
</div>`;
}

export function fig(title, code, year, value) {
  return `<figure class="fig"><div class="lbl"><span>${title}</span><span class="src">${code}</span></div><p class="big">${value}</p>${code.startsWith('BPS') ? bps(code.slice(4), year) : wb(code, year)}</figure>`;
}

export function footnotes(list) {
  return `<div class="foot"><h2>Definitions, sources and notes</h2><ol>${list.map((t) => `<li>${t}</li>`).join('')}</ol></div>`;
}

// The conventions table, printed under the figures of every page that carries a series.
export function about({ unit = '% per year', geo = 'Indonesia, national', period = '2015-2024', index = 'None' } = {}) {
  const rows = [
    ['Coverage', geo],
    ['Unit', unit],
    ['Period', period],
    ['Base or price', index],
    ['Source', 'BPS Statistics Indonesia; World Bank WDI'],
    ['Updated', '27 November 2026'],
    ['Licence', 'CC BY 4.0 (BPS); CC BY 4.0 (World Bank)'],
  ];
  return `<table class="about"><caption>About these figures</caption><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
}

export function MISSING() {
  return `${head('Page not found', { lede: 'That address is not a NusaStat page.', year: '' })}
<p><a href="#/">Go to the dashboard</a> for the population, economy, prices, employment, regions and society pages.</p>`;
}

// A chart readout: the hit row under the pointer, focus or click, filled from the chart's form in the current unit.
export function attachTip(card) {
  const chart = card.matches('[data-chart]') ? card : card.querySelector('[data-chart]');
  const read = chart?.querySelector('.readout');
  if (!chart || !read) return;
  const unit = () => document.querySelector('[data-unit="myr"]')?.getAttribute('aria-pressed') === 'true' ? 'w' : 'v';
  const show = (hit) => {
    if (!read) return;
    const form = FORMS[read.dataset.form];
    if (!form) return;
    read.innerHTML = `${esc(form.rows[Number(hit.dataset.i)].label)}: <strong>${esc(form.rows[Number(hit.dataset.i)][unit()])}</strong>`;
  };
  chart?.querySelectorAll('.hit').forEach((hit) => {
    for (const kind of ['pointerenter', 'focus', 'click']) {
      hit.addEventListener(kind, () => {
        chart.querySelectorAll('.hit[data-on]').forEach((h) => h.removeAttribute('data-on'));
        hit.dataset.on = '';
        show(hit);
      });
    }
  });
  read.textContent = 'Hover, focus or click for a value.';
  read.setAttribute('aria-live', 'polite');
}
