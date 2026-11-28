# makefun-best-national-statistics-site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/victory-c/makefun-best-national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/victory-c/makefun-best-national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Common Ground is an original, independent UK statistics explorer: 12 World Bank indicators across people, the economy and the environment, with historical charts, four-country comparisons, searchable data, CSV exports and transparent methodology. Its restrained editorial design works on desktop and mobile. No frameworks, external assets, tracking or runtime network dependencies.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dsps50bd&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>

## Explore

- National overview: key figures, sparklines, population history and topic navigation.
- Economy, people and environment: every measure links to its complete series.
- Indicator explorer: 5-year, 10-year and full-history charts; accessible year readouts; table view; source notes and downloads.
- Country comparison: UK, France, Germany and USA; selectable indicator and common observation year.
- Data library: live search, topic filters, sorting and attributed CSV exports.
- Sources and methods: indicator definitions, caveats, update dates and exact retrieval queries.
- Global search: click the search icon or press `/`; Escape closes it.

## Data honesty

This is explicitly a historical 2000–2023 edition, not a current-release dashboard. Energy observations end in 2021 and are individually dated. Source data was retrieved during this build from the World Bank API; the local JSON preserves unrounded observations and exact API queries. Missing observations are never filled. Dollar GDP is nominal; annual inflation is an annual average; unemployment is an ILO modelled estimate. Percentage-valued series report percentage-point changes. Definitions and reuse terms are available in the app.

Website code: SPDX-License-Identifier MIT. Source data: World Bank WDI, subject to the World Bank data terms and dataset-specific rights. The required make.fun dossier library is vendored unchanged from the competition kit.

## Export for the grader

Node.js 22.18+ is required. The exporter uses only the standard library, needs no network and resolves input paths relative to its own file:

```sh
MAKEFUN_OUTPUT_DIR="$PWD/out" node main.ts
```

The output contains `app/`, four original browser screenshots and a deterministic `dossier.json`. Serve `app/` with any static HTTP server; no build step is needed. Do not open the app using a `file://` URL, because browsers restrict loading local JSON that way.

## Reproduce development checks

The published site and exporter have no npm dependencies. Browser tests alone use Playwright installed outside the repository:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node tools/test-browser.mjs
```

Keep `node serve.ts` running on port 8080. `tools/fetch-data.mjs` is an optional, network-using build-time source refresh utility; the submitted exporter never runs it. Refreshing changes the historical snapshot and should be reviewed before committing.
