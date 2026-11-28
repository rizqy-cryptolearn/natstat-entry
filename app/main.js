// Hash router and page controls. Routes: #/ (dashboard) and one page each for population, economy, prices, employment,
// regions and society, all of them plain names in PAGES. window.__shotReady is false while a page builds and true once
// it is on screen. The unit toggle reprints every rupiah figure and readout in place, never re-rendering.

import * as v from './views.js';
import { attachTip } from './ui.js';
import { FORMS } from './data.js';
import { rupiah } from './format.js';

const PAGES = {
  dashboard: v.dashboard,
  population: v.population,
  economy: v.economy,
  prices: v.prices,
  employment: v.employment,
  regions: v.regions,
  society: v.society,
};
const TITLES = { dashboard: 'Dashboard', population: 'Population', economy: 'Economy', prices: 'Prices and poverty', employment: 'Employment', regions: 'Regions', society: 'Society' };

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
document.getElementById('stripPop').textContent = '283.49m people';
let unit = 'short';
let regions = { q: '', island: v.ISLANDS[0], sort: 'pop', dir: -1 };

// Reprint one value under the chosen unit: rupiah figures, ranked rows and the open readout.
const paintOne = (el) => {
  const form = FORMS[el.closest('[data-chart]')?.querySelector('.readout')?.dataset.form] ?? null;
  if (el.dataset.fmt) el.textContent = rupiah(Number(el.dataset.fmt) * { T: 1e12, G: 1e9, M: 1e6 }[el.dataset.n ?? 'T'], unit);
  else if (form && el.classList.contains('rv')) el.innerHTML = form.rows[Number(el.dataset.i)]?.[unit === 'myr' ? 'w' : 'v'] ?? '';
  else if (form && el.classList.contains('readout')) {
    const hit = el.closest('[data-chart]').querySelector('.hit:focus') ?? el.closest('[data-chart]').querySelector('.hit[data-on]');
    const row = hit ? form.rows[Number(hit.dataset.i)] : null;
    el.innerHTML = row ? `${row.label}: <strong>${unit === 'myr' ? row.w : row.v}</strong>` : 'Hover, focus or click for a value.';
  }
};

function paint() {
  document.querySelectorAll('#main [data-fmt], #main .rv, #main .readout').forEach(paintOne);
}

function setUnit(next) {
  unit = next;
  document.querySelectorAll('[data-unit]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unit === unit)));
  paint();
}

// The regions table: filter, sort and re-cap the count, all from `regions`.
function bindRegions() {
  const box = document.getElementById('table');
  const q = document.getElementById('q');
  const island = document.getElementById('island');
  q.value = regions.q;
  island.value = regions.island;
  const draw = () => {
    const sort = v.SORTS.find((s) => s.key === regions.sort) ?? v.SORTS[4];
    const list = v.PROVINCES_FILTER(regions).sort((a, b) => (typeof a[sort.key] === 'string' ? a[sort.key].localeCompare(b[sort.key]) : a[sort.key] - b[sort.key]) * regions.dir);
    box.innerHTML = v.provincesTable(list, regions.island === v.ISLANDS[0] ? '' : regions.island);
    box.querySelectorAll('th button').forEach((b) => {
      const on = b.dataset.sort === regions.sort;
      b.dataset.dir = on ? (regions.dir === 1 ? 'asc' : 'desc') : '';
      b.closest('th').setAttribute('aria-sort', on ? (regions.dir === 1 ? 'ascending' : 'descending') : 'none');
      b.addEventListener('click', () => {
        const text = ['name', 'island', 'capital'].includes(b.dataset.sort);
        regions.dir = on ? -regions.dir : text ? 1 : -1;
        regions.sort = b.dataset.sort;
        draw();
      });
    });
  };
  q.addEventListener('input', () => { regions.q = q.value; draw(); });
  island.addEventListener('change', () => { regions.island = island.value; draw(); });
  document.getElementById('reset').addEventListener('click', () => { regions = { q: '', island: v.ISLANDS[0], sort: 'pop', dir: -1 }; q.value = ''; island.value = v.ISLANDS[0]; draw(); });
  draw();
}

function bind() {
  main.querySelectorAll('.chart').forEach((chart) => attachTip(chart));
  if (routeName() === 'regions') bindRegions();
}

function routeName() {
  return (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'dashboard');
}

function render() {
  window.__shotReady = false;
  const route = routeName();
  const page = PAGES[route] ?? v.missing;
  document.title = `${TITLES[route] ?? 'Not found'} · NusaStat`;
  main.innerHTML = page();
  nav.querySelectorAll('a').forEach((a) => {
    if (a.getAttribute('href') === `#/${route === 'dashboard' ? '' : route}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
  bind();
  if (unit !== 'short') paint();
  window.__shotReady = true;

}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
});
document.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => setUnit(b.dataset.unit)));
window.addEventListener('hashchange', render);
render();
