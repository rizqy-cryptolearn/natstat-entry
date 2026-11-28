# NusaStat — Indonesia's statistics, one working desk

[![make.fun bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/rizqy-cryptolearn/natstat-entry/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/rizqy-cryptolearn/natstat-entry/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

An entry for make.fun's *best national statistics site* bounty. NusaStat is an original statistics site for Indonesia:
seven pages (dashboard, population, economy, prices and poverty, employment, regions, society) on hash routes, every
figure a published BPS Statistics Indonesia or World Bank value printed with its source and year, every total summed
from the arrays in `app/data.js`, every chart drawn by hand in SVG. No framework, no build step, no network request: the
site is plain files under `app/` and runs from any static server.

Controls: province search, island filter and sortable columns on the regions table; a short / juta-miliar unit toggle in
the header; chart readouts on hover or keyboard focus.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `app/` and `screenshots/` to `out/` and writes `out/dossier.json`. To look at the site, run `node tools/serve.ts`
and open <http://localhost:8080>.

## Layout

| path | job |
|---|---|
| `app/index.html` | the shell: header, navigation, footer |
| `app/main.js` | hash router and page controls |
| `app/views.js` | HTML for each page |
| `app/data.js` | every figure, with its source and year, and the chart readouts |
| `app/charts.js` | SVG line, bar and ranked charts |
| `app/format.js` | number, people and rupiah formatting |
| `app/ui.js` | citations, page heads, figure blocks, chart readouts |
| `app/style.css` | the whole design, desktop and phone |

Sources: [BPS Statistics Indonesia](https://www.bps.go.id) and [World Bank Open Data](https://data.worldbank.org).
Independent republication; MIT licensed.

Make.fun referral: <https://make.fun/?ref=fptd0hj1>
