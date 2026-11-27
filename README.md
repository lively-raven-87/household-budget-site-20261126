# household-budget-site-20261126

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lively-raven-87/household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lively-raven-87/household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Dana Rumah** — a household budget site for Indonesian families. It runs offline from static files, on a desktop and on a phone: a monthly overview with income, spending, remaining budget and savings rate; a canvas chart of spending per category against its budget; a transactions page where you add, filter and delete entries; a budget page where every category limit can be edited; and savings goals with progress bars and top-ups. All data lives in the browser's localStorage — nothing is sent anywhere. `main.ts` hands the site in: it copies `app/` and `screenshots/` to the output and writes `dossier.json`.

## Run it

```sh
python3 -m http.server --directory app 8080
# open http://localhost:8080/
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=200tdmdd&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
