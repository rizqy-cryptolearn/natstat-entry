// The seven pages, built from data.js. Each returns its HTML; main.js inserts it, then binds the page's controls and
// readouts. Totals are summed from the arrays at build time, never typed in.

import * as d from './data.js';
import { count, people, pct, rupiah, up, tick } from './format.js';
import { lineChart, bars, ranked, band } from './charts.js';
import { esc, src, wb, bps, head, fig, footnotes, about, MISSING } from './ui.js';

// A value in rupiah, as a toggle span: `n` is the trailing part of a unit function name in format.js, `raw` its input.
const RU = { T: 1e12, G: 1e9, M: 1e6 };
const tog = (raw, n = 'T') => `<span data-fmt="${raw}" data-n="${n}">${rupiah(raw * RU[n])}</span>`;

export const missing = MISSING;

const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
const density = (p) => p.pop / p.area;
const warea = sum(d.PROVINCES, 'area');
const wpop = sum(d.PROVINCES, 'pop');
const LE = d.LE_BY_SEX.at(-1);
const LE0 = d.LE_BY_SEX[0];
const POV = d.POVERTY.at(-1);
const POV0 = d.POVERTY[0];
const INFL = d.INFLATION.at(-1);
const GDP = d.GDP_ANNUAL.at(-1);
const DENSE = [...d.PROVINCES].sort((a, b) => density(b) - density(a))[0];
// Lowest density of all 38 provinces: South Papua, 9 a km², against Jakarta's 16,020.
const SPARSE = [...d.PROVINCES].sort((a, b) => density(a) - density(b))[0];
const LARGEST = [...d.PROVINCES].sort((a, b) => b.pop - a.pop)[0];

// A dashboard tile for one headline indicator. The unit of both the value and the change comes from `k.unit`.
function tile(k) {
  const v = k.unit === 'people' ? people(k.value, 'people') : `${k.value.toFixed(2)} ${k.unit}`;
  const suffix = k.unit === 'years' ? ' years' : k.unit === '%' ? ' pp' : '%';
  return `<a class="tile" href="${k.href}">
  <span class="h"><span>${esc(k.label)}</span><span class="yr">${k.year}</span></span>
  <span class="v">${v}</span>
  <span class="d"><span class="${k.change > 0 ? 'up' : 'down'}">${up(k.change, 2)}${suffix}</span> · ${esc(k.note)}</span>
</a>`;
}

// ---- dashboard ----

export function dashboard() {
  const [pop] = d.KPIS;
  const young = d.POP_AGE.slice(0, 4);
  const older = +(100 - sum(young, 'share')).toFixed(1);
  return `<section class="hero intro">
  <div>
    <h1>283.5 million people, 5% growth and a poverty rate under 9%.</h1>
    <p>NusaStat gathers Indonesia's headline statistics into one working desk: people, output, prices, jobs, provinces and social conditions, each figure with the BPS or World Bank release and its year.</p>
    <a class="cta" href="#/population">Population and people</a><a class="cta ghost" href="#/economy">Economy</a><a class="cta ghost" href="#/regions">Provinces</a>
  </div>
  <div class="popbox">
    <p class="fh">Population, mid-2024</p>
    <p class="n">283.49m</p>
    <p class="small">${up(pop.change)}% past year · ${pop.year}, World Bank</p>
    ${band(young.map((a, i) => ({ share: a.share, tone: i + 1 })).concat([{ share: older, tone: 5 }]), 'Population by age')}
    <div class="keys">${young.map((a, i) => `<span class="sw" style="background:var(--s${i + 1})"></span><span>${a.group}: ${pct(a.share, 1)}</span>`).join('')}<span class="sw" style="background:var(--s5)"></span><span>60+: ${pct(older, 1)}</span></div>
    ${wb('SP.POP.TOTL', 2024)}
  </div>
</section>
<section class="grid g3 tiles" aria-label="Headline indicators">${d.KPIS.map(tile).join('')}</section>
<div class="grid g2" style="margin-top:18px">
  <div class="card"><h2>Output grows 5% a year but for the 2020 slump</h2><p class="para">Annual change in real GDP. The 2020 contraction and the 2021 reopening are shaded.</p>
    <div class="chart-card">${lineChart({ form: 'growth', rows: d.GDP_GROWTH, y: 'rate', label: 'Real GDP growth', ticks: [-3, 0, 3, 6], xTicks: [2016, 2019, 2022], shades: [[5, 6]], axis: (t) => t + '%' })}</div>
    ${wb('NY.GDP.MKTP.KD.ZG', 2024)}</div>
  <div class="card"><h2>Poverty has fallen for a second year</h2><p class="para">Share of people under the national line. The line itself was lifted to Rp${count(d.POVERTY_LINE.rupiah)} a person a month and the rate fell anyway.</p>
    <div class="chart-card">${lineChart({ form: 'pov', rows: d.POVERTY, y: 'rate', label: 'Poverty', ticks: [8, 9, 10], xTicks: [2020, 2023], axis: (t) => t + '%' })}</div>
    ${bps('poverty rounds', 2025)}</div>
</div>
<p class="note">Annual releases; tiles show the change on the previous release. Money figures switch to juta/miliar at the top of the page.</p>`;
}

// ---- population ----

export function population() {
  const POP = d.POPULATION.at(-1);
  // People outside working age (under 15, or 60 and over) for every 100 inside it (15-59), from the age shares.
  const dep = Math.round((sum(d.POP_AGE.filter((a) => ['0-14', '60-64', '65+'].includes(a.group)), 'share') / sum(d.POP_AGE.filter((a) => ['15-29', '30-44', '45-59'].includes(a.group)), 'share')) * 100);
  return `${head('Population', { lede: 'A quarter of a billion people, most of them on Java, with growth back under one per cent a year and 8.1% of people already 65 or older.', year: 2024, label: 'Mid-year estimate' })}
<div class="grid figs">
  ${fig('Total population', 'SP.POP.TOTL', 2024, people(POP.pop, 'people'))}
  ${fig('Annual growth', 'SP.POP.GROW', 2024, pct(POP.growth, 2))}
  ${fig('Density, people per km²', 'EN.POP.DNST', 2024, count(d.POP_DENSITY))}
  ${fig('Share in cities', 'SP.URB.TOTL.IN.ZS', 2024, pct(d.POP_CITY.share, 1))}
</div>
<p class="note">Density is the World Bank's own EN.POP.DNST for 2024, 149.8, against the 145.85 the 283.49m people and 1,943,697 km² of the provincial table give.</p>
<div class="grid" style="margin-top:18px">
  <div class="card"><h2>Population by year</h2><p class="para">Millions at mid-year, with the annual growth rate in the readout.</p>
    <div class="chart-card">${lineChart({ form: 'pop', rows: d.POPULATION, y: 'pop', label: 'Population', ticks: [260e6, 270e6, 280e6], xTicks: [2016, 2018, 2020, 2022], axis: (t) => `${t / 1e6}m` })}</div>
    ${wb('SP.POP.TOTL', 2024)}</div>
</div>
<div class="grid g23" style="margin-top:18px">
  <div class="card"><h2>Age structure, 2024</h2><p class="para">Share of people by age band, on the BPS inter-censal projection.</p>
    <div class="chart-card">${ranked({ form: 'age', rows: d.POP_AGE, name: 'group', value: 'share', max: 25, fact: (r) => `${r.share}% of people`, label: 'Age bands' })}</div>
    ${bps('projection', 2024)}
    <p class="note">24.5% are under 15 and 8.1% are 65 or over: about ${dep} people outside working age for every 100 inside it.</p></div>
  <div class="col">
    <div class="card"><h3>Java carries the most</h3><p class="para">Jakarta holds ${count(Math.round(density(DENSE)))} people per km²; ${esc(SPARSE.name)} ${Math.round(density(SPARSE))}.</p>${bps('areas and estimates', 2024)}</div>
    <div class="card"><h3>Biggest province</h3><p class="para">${LARGEST.name} alone holds ${people(LARGEST.pop, 'people')}, ${pct((LARGEST.pop / wpop) * 100, 1)} of the people of the ${d.ADMIN} provinces.</p>${bps('estimates', 2024)}</div>
    <div class="card"><h3>Ageing at the edges</h3><p class="para">Growth runs below one per cent a year and 8.1% of people are 65 or over, against 5.0% at the 2010 census.</p>${bps('projection (2024) and 2010 census, age structure', 2024)}</div>
  </div>
</div>
${about({ unit: 'People; %; people per km²', period: '2015-2024' })}
<p class="note">Provincial detail, with search and sorting, is on the <a href="#/regions">Regions</a> page.</p>`;
}

// ---- economy ----

export function economy() {
  return `${head('Economy', { lede: 'Output, growth, the value each industry adds and what a head of population earns. 2020 remains the deepest year in the series.', year: 2024 })}
<div class="grid figs">
  ${fig('Real GDP, 2010 prices', 'NY.GDP.MKTP.KD', 2024, tog(GDP.gdp))}
  ${fig('Real GDP growth', 'NY.GDP.MKTP.KD.ZG', 2024, pct(d.GDP_GROWTH.at(-1).rate, 2))}
  ${fig('GDP per head', 'NY.GDP.PCAP.CD', 2024, 'US$' + count(d.GDP_PC.at(-1).usd))}
  ${fig('Growth in 2020', 'NY.GDP.MKTP.KD.ZG', 2020, pct(d.GDP_GROWTH[5].rate, 2))}
</div>
<div class="card" style="margin-top:18px">
  <h2>Real GDP growth by year</h2>
  <p class="para">Annual change in output at 2010 prices, 2015 to 2024. Five years near 5%, a 2.07% contraction in the pandemic year, then a rebound and a return to 5%.</p>
  <div class="duo">
    <div><div class="chart-card">${lineChart({ form: 'growth', rows: d.GDP_GROWTH, y: 'rate', label: 'Real GDP growth', ticks: [-3, 0, 3, 6], xTicks: [2016, 2019, 2022], shades: [[5, 6]], axis: (t) => t + '%' })}</div>${wb('NY.GDP.MKTP.KD.ZG', 2024)}</div>
    <div><div class="chart-card">${bars({ form: 'growth', rows: d.GDP_GROWTH, x: (r) => String(r.year), y: 'rate', label: 'Growth by year as bars', ticks: [-3, 0, 3, 6], axis: (t) => t + '%' })}</div><p class="note">The same series as bars: 2020 is the blue-red bar below zero.</p></div>
  </div>
</div>
<div class="grid g23" style="margin-top:18px">
  <div class="card"><h2>Value added by industry, 2024</h2><p class="para">Gross value added at current prices; the share under each name is of the ten industries shown.</p>
    <div class="chart-card">${ranked({ form: 'gva', rows: d.FORMS.gva.rows, name: 'label', value: 'gva', max: d.INDUSTRY[0].gva, fact: (r) => r.v, label: 'Value added by industry', sub: (r) => r.share, chars: 8 })}</div>
    ${bps('national accounts', 2024)}
    <p class="note">Manufacturing adds ${pct((d.INDUSTRY[0].gva / sum(d.INDUSTRY, 'gva')) * 100, 1)} of the value added in the ten industries shown, agriculture ${pct((d.INDUSTRY[2].gva / sum(d.INDUSTRY, 'gva')) * 100, 1)}.</p></div>
  <div class="card"><h2>GDP per head</h2><p class="para">Current US dollars a person. The 2020 dollar fall was the rupiah's; in constant rupiah a head keeps rising.</p>
    <div class="chart-card">${lineChart({ form: 'pc', rows: d.GDP_PC, y: 'usd', label: 'GDP per head', ticks: [3000, 4000, 5000], xTicks: [2017, 2021], axis: (t) => '$' + Math.round(t / 1000) + 'k' })}</div>
    ${wb('NY.GDP.PCAP.CD', 2024)}</div>
</div>
${about({ unit: 'Rupiah, GDP; % per year; US$', index: 'Constant 2010 prices (GDP); current prices (value added)' })}`;
}

// ---- prices ----

export function prices() {
  const sp = d.INFLATION.find((r) => r.year === 2022);
  return `${head('Prices and poverty', { lede: 'Consumer inflation, the national poverty line, the share of people under it and the inequality behind it.', year: 2025 })}
<p class="note" style="border-left-color:var(--accent)">The national line rose from Rp${count(d.POVERTY_LINE.before)} to <b>Rp${count(d.POVERTY_LINE.rupiah)}</b> a person a month by March 2025 (BPS). A higher line normally lifts the count; the rate fell anyway, from 8.57% in September 2024 to ${pct(POV.rate)} in March 2025.</p>
<div class="grid figs">
  ${fig('Consumer inflation', 'FP.CPI.TOTL.ZG', INFL.year, pct(INFL.rate))}
  ${fig('Inflation in 2022', 'FP.CPI.TOTL.ZG', sp.year, pct(sp.rate))}
  ${fig('Poverty rate', 'BPS/SI.POV.NATL', POV.year, pct(POV.rate))}
  ${fig('Poverty line, a person', 'BPS/SI.POV.NATL', d.POVERTY_LINE.year, 'Rp' + count(d.POVERTY_LINE.rupiah) + '/mo')}
</div>
<div class="grid g2" style="margin-top:18px">
  <div class="card"><h2>Prices and poverty together</h2><p class="para">Poverty follows the line rather than inflation directly; the annual inflation and the survey rounds sit here side by side.</p>
    <h3 class="h3">Inflation, % a year</h3>
    <div class="chart-card">${bars({ form: 'infl', rows: d.INFLATION, x: (r) => String(r.year), y: 'rate', label: 'Inflation by year', ticks: [0, 3, 6], dashAt: 0, axis: (t) => t + '%' })}</div>
    ${wb('FP.CPI.TOTL.ZG', 2024)}
    <h3 class="h3">Poverty, % of people, by round</h3>
    <div class="chart-card">${bars({ form: 'pov', rows: d.POVERTY, x: (r) => r.round, y: 'rate', label: 'Poverty by round', ticks: [8, 9, 10], axis: (t) => t + '%' })}</div>
    ${bps('poverty rounds', '2019-2025')}</div>
  <div class="card"><h2>Inequality</h2><p class="para">The Gini ratio against consumption. Above 0.38 the top spenders outlay a large multiple of the bottom; the ratio has moved between 0.380 and 0.388 since 2019.</p>
    <p class="fig"><span class="lbl"><span>Gini ratio, March 2023</span></span><span class="big">${d.GINI.at(-1).ratio.toFixed(3)}</span></p>
    <div class="chart-card">${lineChart({ form: 'gini', rows: d.GINI, y: 'ratio', label: 'Gini ratio', ticks: [0.378, 0.383, 0.388], xTicks: [2020, 2022], axis: (t) => t.toFixed(3) })}</div>
    ${bps('consumption survey, March and September rounds', '2019-2023')}
    <p class="note">The poverty rate has fallen without the spread of spending narrowing.</p></div>
</div>
<p class="note">Poverty is counted against the national line and measured twice a year (March and September); the line is the rupiah value of 2,100 kcal of food plus an allowance for housing and clothing.</p>`;
}

// ---- employment ----

export function employment() {
  const total = sum(d.WORKERS_AGE, 'workers');
  return `${head('Employment', { lede: 'Unemployment, the labour force behind it and the gap between men and women. Participation has risen slowly while unemployment has stayed near 3%.', year: 2024 })}
<div class="grid figs">
  ${fig('Unemployment rate', 'SL.UEM.TOTL.ZS', 2024, pct(d.UNEMPLOYMENT.at(-1).rate, 2))}
  ${fig('People in the labour force', 'SL.TLF.TOTL.IN', 2024, people(d.LABOUR.working, 'people'))}
  ${fig('Participation, 15+', 'SL.TLF.ACTI.ZS', 2024, pct(d.LABOUR.participation, 1))}
  ${fig('Participation in 2015', 'SL.TLF.ACTI.ZS', 2015, pct(d.PARTICIPATION[0].rate, 1))}
</div>
<div class="grid g23" style="margin-top:18px">
  <div class="card"><h2>Unemployment by year</h2><p class="para">Share of the labour force out of work. The modelled rate is higher in the 2015-2018 years and has come down to just over three per cent.</p>
    <div class="chart-card">${lineChart({ form: 'unemp', rows: d.UNEMPLOYMENT, y: 'rate', label: 'Unemployment', ticks: [3, 4, 5], xTicks: [2016, 2019, 2022], shades: [[4, 5]], axis: (t) => t + '%' })}</div>
    ${wb('SL.UEM.TOTL.ZS', 2024)}</div>
  <div class="card"><h2>Men and women</h2><p class="para">Participation at 15 and over, 2024. The ${(d.LABOUR_SEX.male - d.LABOUR_SEX.female).toFixed(1)}-point gap is the largest single divide in the market.</p>
    <div class="chart-card">${ranked({ form: 'sex', rows: [{ name: 'Men', rate: d.LABOUR_SEX.male }, { name: 'Women', rate: d.LABOUR_SEX.female }], name: 'name', value: 'rate', max: 100, fact: (r) => pct(r.rate, 1) + ' of people 15+', label: 'Participation by sex' })}</div>
    ${wb('SL.TLF.CACT.MA.ZS, SL.TLF.CACT.FE.ZS', 2024)}</div>
</div>
<div class="card" style="margin-top:18px"><h2>People in work by age, 2024</h2><p class="para">${people(total, 'people')} in work by age band; ${pct((d.WORKERS_AGE[0].workers / total) * 100, 1)} are 15 to 24.</p>
  <div class="chart-card">${ranked({ form: 'labAge', rows: d.WORKERS_AGE, name: 'group', value: 'workers', max: d.WORKERS_AGE[1].workers, fact: (r) => people(r.workers), label: 'People in work by age', inBar: 1 })}</div>
  ${bps('Labour Force Survey, August round', 2024)}
  <p class="note">The age split counts people in work from the August 2024 Sakernas round, ${people(total, 'people')}. The labour-force total above is ${people(d.LABOUR.working, 'people')} from the World Bank: the gap is the ${people(Math.round((d.LABOUR.working * d.UNEMPLOYMENT.at(-1).rate) / 100), 'people')} out of work (${pct(d.UNEMPLOYMENT.at(-1).rate, 2)}) plus the two surveys' different coverage.</p></div>
${about({ unit: '% of the labour force', period: '2015-2024 (unemployment)' })}
<p class="note">The ${pct(100 - d.LABOUR.participation, 1)} outside the labour force are studying, in unpaid housework or not looking for work.</p>`;
}

// ---- regions ----

export const ISLANDS = ['All islands', 'Java', 'Sumatra', 'Kalimantan', 'Sulawesi', 'Bali & Nusa Tenggara', 'Maluku & Papua'];
export const SORTS = [
  { key: 'name', dir: 1, label: 'Province' },
  { key: 'island', dir: 1, label: 'Island group' },
  { key: 'capital', dir: 1, label: 'Capital' },
  { key: 'area', dir: -1, label: 'Area, km²' },
  { key: 'pop', dir: -1, label: 'Population 2024' },
  { key: 'share', dir: -1, label: 'Share of people' },
  { key: 'density', dir: -1, label: 'People per km²' },
];

export function PROVINCES_FILTER({ q, island }) {
  const needle = q.trim().toLowerCase();
  // Share and density are computed here, so the table's sort buttons for
  // those columns have a value to sort on.
  return d.PROVINCES.filter((p) => (!island || island === ISLANDS[0] || p.island === island) && (!needle || p.name.toLowerCase().includes(needle) || p.capital.toLowerCase().includes(needle))).map((p) => ({ ...p, share: (p.pop / wpop) * 100, density: density(p) }));
}

export function provincesTable(list, island) {
  const near = island ?? '';
  const rows = list ?? [];
  let html = '';
  for (const p of rows) html += `<tr><td>${esc(p.name)}</td><td>${esc(p.island)} <span class="badge">${String(p.code).padStart(2, '0')}</span></td><td>${esc(p.capital)}</td><td class="num">${count(p.area)}</td><td class="num">${count(p.pop)}</td><td class="num">${pct((p.pop / wpop) * 100, 2)}</td><td class="num"><span class="dens"><i style="width:${Math.max(4, Math.min(46, Math.round(density(p) / 200)))}px"></i>${count(Math.round(density(p)))}</span></td></tr>`;
  return `<p class="count" id="count"><b>${rows.length}</b> of ${d.ADMIN} provinces${near ? ' in ' + esc(near) : ''} · <b>${count(sum(rows, 'pop'))}</b> people · <b>${count(sum(rows, 'area'))}</b> km²</p>
<div class="tablewrap"><table><caption>Provinces of Indonesia${near ? ' — ' + esc(near) : ''}</caption>
<thead><tr>${SORTS.map((s) => `<th scope="col" aria-sort="none"><button type="button" data-sort="${s.key}">${s.label}</button></th>`).join('')}</tr></thead>
<tbody>${html || `<tr><td colspan="7" class="empty">No province matches that search. Try a shorter name, or reset the filters.</td></tr>`}</tbody>
<tfoot><tr><th scope="row">All ${d.ADMIN} provinces</th><td></td><td></td><td class="num">${count(warea)}</td><td class="num">${count(wpop)}</td><td class="num">100.00%</td><td class="num">${Math.round(wpop / warea)}</td></tr></tfoot></table></div>`;
}

export function regions() {
  const sorted = [...d.PROVINCES].sort((a, b) => b.pop - a.pop);
  return `${head('Regions', { lede: `Population, land area and density for all ${d.ADMIN} provinces. Search and filter the table, sort any column: ${DENSE.name} packs ${count(Math.round(density(DENSE)))} people into a km² against ${SPARSE.name}'s ${Math.round(density(SPARSE))}.`, year: 2024 })}
<div class="grid g3" style="margin-top:2px">
  <div class="card"><h3>Total population</h3><p class="fig"><span class="big">${people(wpop, 'people')}</span></p><p class="note">Summed from the ${d.ADMIN} provinces below.</p></div>
  <div class="card"><h3>Total land area</h3><p class="fig"><span class="big">${count(warea)} km²</span></p><p class="note">Summed from the provinces; average density ${Math.round(wpop / warea)} a km².</p></div>
  <div class="card"><h3>Most crowded</h3><p class="fig"><span class="big">${esc(DENSE.name)}</span></p><p class="note">${count(Math.round(density(DENSE)))} people per km².</p></div>
</div>
<div class="controls" style="margin-top:18px">
  <label class="field">Search provinces<input id="q" type="search" placeholder="Name or capital" autocomplete="off"></label>
  <label class="field">Island group<select id="island">${ISLANDS.map((i) => `<option>${esc(i)}</option>`).join('')}</select></label>
  <button type="button" class="btn" id="reset">Reset filters</button>
</div>
<div id="table">${provincesTable(sorted, '')}</div>
<p class="note">${esc(d.TABLE_NOTES.provinces)} Click a header to sort; click again to reverse.</p>
${about({ unit: 'People; km²; people per km²', period: '2024', index: 'BPS provincial land area' })}`;
}

// ---- society ----

export function society() {
  return `${head('Society', { lede: 'Health and education: life expectancy, deaths under five, schooling and what the state spends on it.', year: 2024 })}
<p class="note" style="border-left-color:var(--accent)">Life expectancy splits by sex: women live ${(LE.female - LE.male).toFixed(2)} years longer than men on the 2024 figures, and the 2020-2021 pandemic cost both sexes nearly three years.</p>
<div class="grid figs">
  ${fig('Life expectancy, both sexes', 'SP.DYN.LE00.IN', 2024, `${LE.total} years`)}
  ${fig('Life expectancy, women', 'SP.DYN.LE00.FE.IN', 2024, `${LE.female} years`)}
  ${fig('Deaths under five, per 1,000', 'SH.DYN.MORT', 2024, d.MORTALITY.at(-1).rate.toFixed(1))}
  ${fig('Mean years of schooling', 'BPS', 2024, `${d.SCHOOL.years} years`)}
</div>
<div class="card" style="margin-top:18px"><h2>Life expectancy since 2019</h2><p class="para">Total and by sex, in years. The line is the total; the readout gives men and women.</p>
  <div class="duo">
    <div><div class="chart-card">${lineChart({ form: 'leboth', rows: d.LE_BY_SEX, y: 'total', label: 'Life expectancy', ticks: [66, 69, 72], xTicks: [2020, 2022], axis: tick })}</div>${wb('SP.DYN.LE00.IN', 2024)}
      <ul class="legend"><li><i style="background:var(--s2)"></i>Both sexes</li><li>Men ${LE0.male} → ${LE.male}</li><li>Women ${LE0.female} → ${LE.female}</li></ul></div>
    <div><div class="chart-card">${bars({ form: 'lebars', rows: d.LE_BY_SEX, x: (r) => String(r.year), y: 'total', label: 'Life expectancy as bars', ticks: [66, 69, 72], axis: tick })}</div><p class="note">The same totals as bars: the dip is 2021, and 2022 has already recovered past 2019.</p></div>
  </div>
</div>
<div class="grid g2" style="margin-top:18px">
  <div class="card"><h2>Deaths under five</h2><p class="para">Per 1,000 live births, every year from 2015 (${d.MORTALITY[0].rate}) to ${d.MORTALITY.at(-1).rate}.</p>
    <div class="chart-card">${lineChart({ form: 'mort', rows: d.MORTALITY, xTicks: [2017, 2019, 2022], y: 'rate', label: 'Under-five mortality', ticks: [15, 20, 25], axis: tick })}</div>
    ${wb('SH.DYN.MORT', 2024)}</div>
  <div class="card"><h2>Education</h2><p class="para">Adults aged 25 and over have ${d.SCHOOL.years} years of schooling on average in 2024 (BPS Human Development Index components); the state spent about a fifth of its budget on education.</p>
    <h3 class="h3">Education in government spending</h3>
    <div class="chart-card">${lineChart({ form: 'edu', rows: d.EDU_SPEND, y: 'share', label: 'Education spending', ticks: [15, 18, 21], xTicks: [2019, 2021], axis: (t) => t + '%' })}</div>
    ${bps('government finance statistics', 2022)}</div>
</div>
${footnotes([
  'Life expectancy at birth, both sexes and by sex: World Bank WDI SP.DYN.LE00.IN, .FE.IN, 2024, which the UN estimates.',
  'Deaths under five per 1,000 live births: World Bank WDI SH.DYN.MORT, 2024.',
  'Mean years of schooling, people 25 and over: BPS Human Development Index component, 2024.',
  'Education as a share of total government expenditure: BPS government finance statistics, 2022, the latest year published.',
])}`;
}
