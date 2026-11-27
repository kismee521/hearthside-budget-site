# Hearthside — Carter Family Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/kismee521/hearthside-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/kismee521/hearthside-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A warm, fully offline household budget site for the Carter family, built for the [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) "Make the best household budget site" bounty.

## What it does

- **Overview** — money in, money out, left to assign and savings rate for the month, a spending-by-category donut, a week-by-week pace chart, and a watch list of categories closest to their line.
- **Budget** — nine category envelopes with editable monthly amounts and live spent-vs-budget bars.
- **Transactions** — a full ledger for two months of family spending: add, delete, filter by category, and search.
- **Bills & Goals** — recurring bills you can mark paid, and savings goals you can top up with one click.

Everything runs locally in the browser with vanilla HTML, CSS and JavaScript — no build step, no network calls. State persists in `localStorage`.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Or open `app/index.html` in any modern browser.

## Entry layout

- `app/` — the site itself (this is what the competition builds and screenshots)
- `screenshots/` — real browser renders of the finished site
- `main.ts` — the competition entry point (builds the submission dossier)
- `.makefun/owner.json` — proves this repository belongs to the entering wallet

MIT licensed.
