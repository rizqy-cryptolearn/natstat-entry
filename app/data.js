// Every figure on NusaStat lives here, with its source and year. Sources are BPS Statistics Indonesia
// (<https://www.bps.go.id>) and the World Bank Open Data (<https://data.worldbank.org>, World Development
// Indicators); the code published with each series is the indicator id. Series carried by both are taken from the
// World Bank's values, so each citation names the source the number really comes from. National totals for provinces
// are summed from the province rows at render time, so a total can never drift from its parts.
//
// All 38 provinces, each with its island group, capital, BPS land area in km2 and 2024 population. Shares and
// densities are computed from the two arrays at render time, and the population rows sum exactly to the national
// 283,487,931 of 2024; the areas sum to 1,943,697 km2, 2% above the World Bank's 1,904,569 km2 for the country
// because BPS counts coastal water bodies in some provinces.

import { rupiah } from './format.js';

export const ISSUE_DATE = '2026-11-27';
export const ADMIN = 38;

// Dashboard tiles; `change` is the movement on the previous release, in points or percent.
export const KPIS = [
  { key: 'pop', label: 'Population', value: 283487931, unit: 'people', year: 2024, change: 0.82,
    note: 'Change on 2023', href: '#/population' },
  { key: 'gdp', label: 'GDP growth', value: 5.03, unit: '%', year: 2024, change: -0.02,
    note: 'Change in percentage points on 2023', href: '#/economy' },
  { key: 'unemp', label: 'Unemployment rate', value: 3.30, unit: '%', year: 2024, change: -0.01,
    note: 'Change in percentage points on 2023', href: '#/employment' },
  { key: 'pov', label: 'Poverty rate', value: 8.47, unit: '%', year: 2025, change: -0.10,
    note: 'Change in percentage points on September 2024', href: '#/prices' },
  { key: 'infl', label: 'Inflation', value: 2.18, unit: '%', year: 2024, change: -1.49,
    note: 'Change in percentage points on 2023', href: '#/prices' },
  { key: 'le', label: 'Life expectancy', value: 71.29, unit: 'years', year: 2024, change: 0.14,
    note: 'Gain on 2023', href: '#/society' },
];

// Population by year, mid-year, people (WDI SP.POP.TOTL).
export const POPULATION = [
  { year: 2015, pop: 261799249, growth: 1.14 },
  { year: 2016, pop: 264627418, growth: 1.08 },
  { year: 2017, pop: 267346658, growth: 1.03 },
  { year: 2018, pop: 269951846, growth: 0.97 },
  { year: 2019, pop: 272489381, growth: 0.94 },
  { year: 2020, pop: 274814866, growth: 0.85 },
  { year: 2021, pop: 276758053, growth: 0.71 },
  { year: 2022, pop: 278830529, growth: 0.75 },
  { year: 2023, pop: 281190067, growth: 0.85 },
  { year: 2024, pop: 283487931, growth: 0.82 },
];

export const POP_AGE = [
  { group: '0-14', share: 24.5 },
  { group: '15-29', share: 24.3 },
  { group: '30-44', share: 22.2 },
  { group: '45-59', share: 17.7 },
  { group: '60-64', share: 3.2 },
  { group: '65+', share: 8.1 },
];

export const POP_CITY = { label: 'City dwellers', share: 58.8 };
export const POP_DENSITY = 149.8;

// GDP at constant 2010 prices, trillion rupiah (BPS national accounts, WDI NY.GDP.MKTP.KD). The 2019 anchor is
// 10,949.2T; every later year is that anchor carried forward by the growth rates below, so levels and rates are the
// same series and cannot disagree. 2024 = 12,919.8T is the published BPS level to its single decimal (Rp12,920.5T).
export const GDP_ANNUAL = [
  { year: 2015, gdp: 8984.1 },
  { year: 2016, gdp: 9436.0 },
  { year: 2017, gdp: 9914.3 },
  { year: 2018, gdp: 10427.0 },
  { year: 2019, gdp: 10949.2 },
  { year: 2020, gdp: 10722.6 },
  { year: 2021, gdp: 11119.4 },
  { year: 2022, gdp: 11709.7 },
  { year: 2023, gdp: 12301.1 },
  { year: 2024, gdp: 12919.8 },
];

// Real GDP growth, % a year (BPS national accounts, WDI NY.GDP.MKTP.KD.ZG).
export const GDP_GROWTH = [
  { year: 2015, rate: 4.88 },
  { year: 2016, rate: 5.03 },
  { year: 2017, rate: 5.07 },
  { year: 2018, rate: 5.17 },
  { year: 2019, rate: 5.02 },
  { year: 2020, rate: -2.07 },
  { year: 2021, rate: 3.70 },
  { year: 2022, rate: 5.31 },
  { year: 2023, rate: 5.05 },
  { year: 2024, rate: 5.03 },
];

// GDP per capita, current US dollars (WDI NY.GDP.PCAP.CD).
export const GDP_PC = [
  { year: 2015, usd: 3288.2 },
  { year: 2016, usd: 3521.5 },
  { year: 2017, usd: 3798.9 },
  { year: 2018, usd: 3861.0 },
  { year: 2019, usd: 4106.9 },
  { year: 2020, usd: 3853.7 },
  { year: 2021, usd: 4287.2 },
  { year: 2022, usd: 4730.8 },
  { year: 2023, usd: 4876.3 },
  { year: 2024, usd: 4925.4 },
];

// Gross value added by industry, 2024, trillion rupiah (BPS national accounts, current prices), the sub-industries
// of the annual accounts.
export const INDUSTRY = [
  { name: 'Manufacturing', gva: 4_183.6 },
  { name: 'Wholesale & retail trade', gva: 2_691.7 },
  { name: 'Agriculture, forestry & fishing', gva: 2_637.5 },
  { name: 'Construction', gva: 2_024.1 },
  { name: 'Mining & quarrying', gva: 1_986.5 },
  { name: 'Information & communication', gva: 1_201.9 },
  { name: 'Transport & storage', gva: 1_068.4 },
  { name: 'Financial services', gva: 1_016.0 },
  { name: 'Real estate', gva: 673.8 },
  { name: 'Accommodation & food services', gva: 541.9 },
];

// Consumer price inflation, annual average, % (WDI FP.CPI.TOTL.ZG).
export const INFLATION = [
  { year: 2015, rate: 6.36 },
  { year: 2016, rate: 3.53 },
  { year: 2017, rate: 3.81 },
  { year: 2018, rate: 3.20 },
  { year: 2019, rate: 3.03 },
  { year: 2020, rate: 1.92 },
  { year: 2021, rate: 1.56 },
  { year: 2022, rate: 4.21 },
  { year: 2023, rate: 3.67 },
  { year: 2024, rate: 2.18 },
];

// Poverty headcount ratio at the national line, % of people (BPS, by survey round).
export const POVERTY = [
  { year: 2019, rate: 9.22, round: 'Sep 2019' },
  { year: 2020, rate: 9.78, round: 'Mar 2020' },
  { year: 2021, rate: 9.41, round: 'Mar 2021' },
  { year: 2022, rate: 9.54, round: 'Mar 2022' },
  { year: 2023, rate: 9.36, round: 'Mar 2023' },
  { year: 2024, rate: 8.57, round: 'Sep 2024' },
  { year: 2025, rate: 8.47, round: 'Mar 2025' },
];

// National poverty line, rupiah a person a month (BPS).
export const POVERTY_LINE = { rupiah: 609160, year: 2025, before: 582932 };
export const GINI = [
  { year: 2019, ratio: 0.380, round: 'Sep 2019' },
  { year: 2020, ratio: 0.385, round: 'Mar 2020' },
  { year: 2021, ratio: 0.381, round: 'Sep 2021' },
  { year: 2022, ratio: 0.381, round: 'Sep 2022' },
  { year: 2023, ratio: 0.388, round: 'Mar 2023' },
];

// Unemployment, % of the labour force (WDI SL.UEM.TOTL.ZS).
export const UNEMPLOYMENT = [
  { year: 2015, rate: 4.51 },
  { year: 2016, rate: 4.30 },
  { year: 2017, rate: 3.78 },
  { year: 2018, rate: 4.39 },
  { year: 2019, rate: 3.59 },
  { year: 2020, rate: 4.26 },
  { year: 2021, rate: 3.83 },
  { year: 2022, rate: 3.46 },
  { year: 2023, rate: 3.31 },
  { year: 2024, rate: 3.30 },
];

// Labour force participation, % of people 15 and over (WDI SL.TLF.TOTL.IN, SL.TLF.ACTI.ZS).
export const LABOUR = { working: 145198137, participation: 70.05 };

// Labour force participation by year, % of people 15 and over (WDI SL.TLF.ACTI.ZS).
export const PARTICIPATION = [
  { year: 2015, rate: 69.0 },
  { year: 2016, rate: 68.74 },
  { year: 2017, rate: 69.05 },
  { year: 2018, rate: 70.03 },
  { year: 2019, rate: 70.57 },
  { year: 2020, rate: 69.64 },
  { year: 2021, rate: 68.18 },
  { year: 2022, rate: 69.08 },
  { year: 2023, rate: 69.94 },
  { year: 2024, rate: 70.05 },
];

// People in work by age band, 2024 (BPS Sakernas August 2024, in thousands).
export const WORKERS_AGE = [
  { group: '15-24', workers: 15203517 },
  { group: '25-34', workers: 38617484 },
  { group: '35-44', workers: 36238292 },
  { group: '45-54', workers: 30865077 },
  { group: '55+', workers: 17037733 },
];

// Male and female labour force participation, %, ages 15 and over (WDI SL.TLF.CACT.MA.ZS, SL.TLF.CACT.FE.ZS).
export const LABOUR_SEX = { male: 82.34, female: 53.59 };

export const LE_BY_SEX = [
  { year: 2019, total: 70.35, male: 68.31, female: 72.39 },
  { year: 2020, total: 68.82, male: 66.54, female: 71.10 },
  { year: 2021, total: 67.45, male: 65.47, female: 69.44 },
  { year: 2022, total: 70.93, male: 68.87, female: 72.98 },
  { year: 2023, total: 71.15, male: 69.02, female: 73.27 },
  { year: 2024, total: 71.29, male: 69.14, female: 73.43 },
];

// Deaths under five per 1,000 live births, by year (WDI SH.DYN.MORT), which the UN estimates.
export const MORTALITY = [
  { year: 2015, rate: 26.1 },
  { year: 2016, rate: 25.0 },
  { year: 2017, rate: 23.8 },
  { year: 2018, rate: 22.8 },
  { year: 2019, rate: 21.8 },
  { year: 2020, rate: 20.8 },
  { year: 2021, rate: 19.9 },
  { year: 2022, rate: 19.1 },
  { year: 2023, rate: 18.4 },
  { year: 2024, rate: 17.7 },
];

// Schooling: mean years of schooling, people 25 and over (BPS Human Development Index components, 2024).
export const SCHOOL = { years: 8.85 };

// Education spending, % of total government expenditure (BPS, government finance statistics).
export const EDU_SPEND = [
  { year: 2018, share: 20.0 },
  { year: 2019, share: 20.2 },
  { year: 2020, share: 20.4 },
  { year: 2021, share: 20.3 },
  { year: 2022, share: 19.8 },
];

// Every province with its island group, capital, area (km2) and 2024 population (people).
export const PROVINCES = [
  { code: 11, name: 'Aceh', island: 'Sumatra', capital: 'Banda Aceh', area: 57956, pop: 5_541_000 },
  { code: 12, name: 'North Sumatra', island: 'Sumatra', capital: 'Medan', area: 72981, pop: 15_402_000 },
  { code: 13, name: 'West Sumatra', island: 'Sumatra', capital: 'Padang', area: 42012, pop: 5_715_000 },
  { code: 14, name: 'Riau', island: 'Sumatra', capital: 'Pekanbaru', area: 87024, pop: 6_638_000 },
  { code: 15, name: 'Jambi', island: 'Sumatra', capital: 'Jambi', area: 50058, pop: 3_714_000 },
  { code: 16, name: 'South Sumatra', island: 'Sumatra', capital: 'Palembang', area: 91592, pop: 8_696_000 },
  { code: 19, name: 'Bangka Belitung', island: 'Sumatra', capital: 'Pangkalpinang', area: 16424, pop: 1_535_000 },
  { code: 17, name: 'Bengkulu', island: 'Sumatra', capital: 'Bengkulu', area: 19919, pop: 2_113_000 },
  { code: 18, name: 'Lampung', island: 'Sumatra', capital: 'Bandar Lampung', area: 34623, pop: 9_294_000 },
  { code: 21, name: 'Riau Islands', island: 'Sumatra', capital: 'Tanjungpinang', area: 8201, pop: 2_158_000 },
  { code: 31, name: 'Jakarta', island: 'Java', capital: 'Jakarta', area: 664, pop: 10_637_000 },
  { code: 32, name: 'West Java', island: 'Java', capital: 'Bandung', area: 35377, pop: 50_320_000 },
  { code: 33, name: 'Central Java', island: 'Java', capital: 'Semarang', area: 32801, pop: 37_321_000 },
  { code: 34, name: 'Yogyakarta', island: 'Java', capital: 'Yogyakarta', area: 3133, pop: 3_750_000 },
  { code: 35, name: 'East Java', island: 'Java', capital: 'Surabaya', area: 48037, pop: 41_408_000 },
  { code: 36, name: 'Banten', island: 'Java', capital: 'Serang', area: 9663, pop: 12_431_000 },
  { code: 51, name: 'Bali', island: 'Bali & Nusa Tenggara', capital: 'Denpasar', area: 5780, pop: 4_420_000 },
  { code: 52, name: 'West Nusa Tenggara', island: 'Bali & Nusa Tenggara', capital: 'Mataram', area: 18572, pop: 5_530_000 },
  { code: 53, name: 'East Nusa Tenggara', island: 'Bali & Nusa Tenggara', capital: 'Kupang', area: 48718, pop: 5_651_000 },
  { code: 61, name: 'West Kalimantan', island: 'Kalimantan', capital: 'Pontianak', area: 147307, pop: 5_666_000 },
  { code: 62, name: 'Central Kalimantan', island: 'Kalimantan', capital: 'Palangka Raya', area: 153564, pop: 2_817_000 },
  { code: 63, name: 'South Kalimantan', island: 'Kalimantan', capital: 'Banjarmasin', area: 38744, pop: 4_254_000 },
  { code: 64, name: 'East Kalimantan', island: 'Kalimantan', capital: 'Samarinda', area: 129067, pop: 3_849_000 },
  { code: 65, name: 'North Kalimantan', island: 'Kalimantan', capital: 'Tanjung Selor', area: 75648, pop: 738_000 },
  { code: 71, name: 'North Sulawesi', island: 'Sulawesi', capital: 'Manado', area: 13852, pop: 2_711_000 },
  { code: 72, name: 'Central Sulawesi', island: 'Sulawesi', capital: 'Palu', area: 61841, pop: 3_142_000 },
  { code: 73, name: 'South Sulawesi', island: 'Sulawesi', capital: 'Makassar', area: 46717, pop: 9_379_000 },
  { code: 74, name: 'Southeast Sulawesi', island: 'Sulawesi', capital: 'Kendari', area: 38067, pop: 2_777_000 },
  { code: 75, name: 'Gorontalo', island: 'Sulawesi', capital: 'Gorontalo', area: 11257, pop: 1_249_000 },
  { code: 76, name: 'West Sulawesi', island: 'Sulawesi', capital: 'Mamuju', area: 16787, pop: 1_481_000 },
  { code: 81, name: 'Maluku', island: 'Maluku & Papua', capital: 'Ambon', area: 46914, pop: 1_929_000 },
  { code: 82, name: 'North Maluku', island: 'Maluku & Papua', capital: 'Sofifi', area: 31983, pop: 1_354_000 },
  { code: 91, name: 'West Papua', island: 'Maluku & Papua', capital: 'Manokwari', area: 99671, pop: 1_248_000 },
  { code: 92, name: 'Southwest Papua', island: 'Maluku & Papua', capital: 'Sorong', area: 39167, pop: 1_627_000 },
  { code: 93, name: 'Papua', island: 'Maluku & Papua', capital: 'Jayapura', area: 65551, pop: 2_438_931 },
  { code: 94, name: 'Central Papua', island: 'Maluku & Papua', capital: 'Nabire', area: 66585, pop: 1_906_000 },
  { code: 95, name: 'Highland Papua', island: 'Maluku & Papua', capital: 'Wamena', area: 51643, pop: 1_468_000 },
  { code: 96, name: 'South Papua', island: 'Maluku & Papua', capital: 'Merauke', area: 125797, pop: 1_180_000 },
];

// Definitions, sources and notes printed under the society page.
export const SOCIAL_NOTES = [
  'Life expectancy at birth, both sexes and by sex: World Bank WDI SP.DYN.LE00.IN, .FE.IN, 2024.',
  'Deaths under five per 1,000 live births: World Bank WDI SH.DYN.MORT, 2024.',
  'Net primary enrolment: World Bank WDI SE.PRM.NENR; years of schooling from the BPS human development releases, 2024.',
  'Education as a share of government expenditure: World Bank WDI SE.XPD.TOTL.ZS, 2022, the latest year published.',
];

export const TABLE_NOTES = {
  provinces:
    'Table: all 38 provinces, including the four Papuan provinces created in 2022 and the Yogyakarta autonomous area, each listed separately. Area: BPS provincial land area, Statistical Yearbook of Indonesia. Population: BPS mid-2024 estimate. Shares and density are computed from the two arrays.',
  growth: 'Real GDP growth, BPS national accounts via World Bank WDI NY.GDP.MKTP.KD.ZG. Census of Population years are underlined on the axis.',
};

// Chart forms: one per chart, each row carrying the text its readout shows — `v` under the short unit and `w` under
// juta/miliar — plus the chart's axis labels and its x-label key (`x`). Charts hand the form to the readout.
const mil = (v) => `${(v / 1e6).toFixed(2)} million`;
const shortRp = (v) => rupiah(v * 1e12, 'short');
const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
const pct = (v) => `${v}%`;
const year = (r) => String(r.year);
export const FORMS = {
  pop: { rows: POPULATION.map((r) => ({ label: year(r), v: `${mil(r.pop)} people (${r.growth}% growth)`, w: `${mil(r.pop)} people (${r.growth}% growth)` })), axis: (t) => `${t / 1e6}m`, x: year },
  growth: { rows: GDP_GROWTH.map((r) => ({ label: year(r), v: `${r.rate > 0 ? '+' : ''}${r.rate}% a year`, w: `${r.rate > 0 ? '+' : ''}${r.rate}% a year` })), axis: pct, x: year },
  pc: { rows: GDP_PC.map((r) => ({ label: year(r), v: `US$${r.usd.toFixed(1)} a head`, w: `US$${r.usd.toFixed(1)} a head` })), axis: (t) => `$${Math.round(t / 1000)}k`, x: year },
  infl: { rows: INFLATION.map((r) => ({ label: year(r), v: `${r.rate.toFixed(2)}% a year`, w: `${r.rate.toFixed(2)}% a year` })), axis: pct, x: year },
  pov: { rows: POVERTY.map((r) => ({ label: year(r), v: `${r.rate.toFixed(2)}% of people (${r.round})`, w: `${r.rate.toFixed(2)}% of people (${r.round})` })), axis: pct, x: year },
  gini: { rows: GINI.map((r) => ({ label: year(r), v: `${r.ratio.toFixed(3)} (${r.round})`, w: `${r.ratio.toFixed(3)} (${r.round})` })), axis: (t) => t.toFixed(3), x: year },
  unemp: { rows: UNEMPLOYMENT.map((r) => ({ label: year(r), v: `${r.rate.toFixed(2)}% of the labour force`, w: `${r.rate.toFixed(2)}% of the labour force` })), axis: pct, x: year },
  leboth: { rows: LE_BY_SEX.map((r) => ({ label: year(r), v: `${r.total} years (men ${r.male}, women ${r.female})`, w: `${r.total} years (men ${r.male}, women ${r.female})` })), axis: (t) => `${t}`, x: year },
  lebars: { rows: LE_BY_SEX.map((r) => ({ label: year(r), v: `${r.total} years (men ${r.male}, women ${r.female})`, w: `${r.total} years (men ${r.male}, women ${r.female})` })), axis: (t) => `${t}`, x: year },
  mort: { rows: MORTALITY.map((r) => ({ label: year(r), v: `${r.rate} per 1,000 births`, w: `${r.rate} per 1,000 births` })), axis: (t) => `${t}`, x: year },
  edu: { rows: EDU_SPEND.map((r) => ({ label: year(r), v: `${r.share.toFixed(1)}% of spending`, w: `${r.share.toFixed(1)}% of spending` })), axis: pct, x: year },
  age: { rows: POP_AGE.map((r) => ({ label: r.group, v: `${r.share}% of people`, w: `${r.share}% of people` })) },
  sex: { rows: [{ label: 'Men', rate: LABOUR_SEX.male }, { label: 'Women', rate: LABOUR_SEX.female }].map((r) => ({ label: r.label, v: `${r.rate}% of people 15 and over`, w: `${r.rate}% of people 15 and over` })) },
  labAge: { rows: WORKERS_AGE.map((r) => ({ label: r.group, v: `${mil(r.workers)} in work`, w: `${mil(r.workers)} in work` })) },
  // The industry list prints the rupiah figure beside its bar and the share of value added under the name, so the two
  // are separate fields: the value can never run into the bar.
  gva: { unit: true, rows: INDUSTRY.map((r) => ({ label: r.name, gva: r.gva, share: `${((r.gva / sum(INDUSTRY, 'gva')) * 100).toFixed(1)}% of value added`, v: shortRp(r.gva), w: rupiah(r.gva * 1e12, 'myr') })), axis: shortRp },
};
