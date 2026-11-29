# makefun-entries-2

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jennifferweslowski-design/makefun-entries-2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jennifferweslowski-design/makefun-entries-2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a household budget planner that runs entirely in the
browser from static files — no build step, no network requests, nothing
leaves the device. It comes pre-loaded with a realistic sample household
(the Alvarez family: two adults, one child, $5,400 take-home pay a month)
so every page shows real figures on first open.

It has six sections, each reached from the top navigation: a dashboard with
monthly income vs spending, a budget breakdown by category with a donut
chart and editable planned amounts, an expense tracker where entries can be
added, edited and deleted (saved in localStorage), a 50/30/20 calculator
that computes the split from the household's own pay and compares it with
actual spending, a savings-goal tracker with progress bars and
contributions, and a plain-language budgeting guide. Charts are hand-drawn
inline SVG, and the layout works on a phone as well as a desktop.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

To open the site itself, serve `app/` with any static server, for example:

```sh
python3 -m http.server --directory app 8080
```

Then open http://localhost:8080/ in a browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9m1pnqst&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
