# Arbies

Live dashboard comparing perpetual futures funding rates across 10 decentralized exchanges, built to spot funding arbitrage opportunities at a glance.

On perpetual futures, a periodic rate is paid between longs and shorts : this is called funding. The same asset often pays a different rate on two exchanges, meaning going long on one and short on the other collects the difference while staying market-neutral.

**Live:** [arbies.vercel.app](https://arbies.vercel.app)

**Stack:** TypeScript, Next.js, React, Tailwind, shadcn/ui, Vercel

## Features

- **Funding view:** annualized funding rate per asset and exchange.
- **Comparison view:** rate spread between exchanges, per asset. Mostly useful for targeting specific DEXes that you want to farm.
- **Coverage:** 800+ assets (crypto, stocks, forex, commodities) across ~1,800 markets on Hyperliquid, Lighter, Paradex, Extended, Variational, Pacifica, Meridian, QFEX, 01 and RISEx.
- **Live data:** refreshed every 60 seconds. An exchange whose API fails shows a warning.

## Automated listings

Exchanges list and delist markets frequently. A daily GitHub Action runs Claude Code ([prompt](scripts/listings/daily-listings-prompt.md)) to sync Arbies with the live markets, then opens a pull request.

- **Human review required:** tickers can be ambiguous (`SPX` can mean S&P500 or SPX6900 memecoin), so nothing is merged automatically.
- **Feedback loop:** mentioning `@claude` in the PR applies corrections, and a run carries the previous run's data if it wasn't merged.
- **Guardrails:** the workflow rejects any change outside the registry files, the agent's tools are allow-listed, and only the maintainer's comments reach the model since the repository is public.

## Engineering highlights

- **Designed to implement new DEXes easily:** Single `Dex` contract to fetch its rates, map its symbols, annualize. Adding an exchange takes one file, one API route and one registry entry ([guide](lib/funding/README.md)).
- **Normalization:** symbols (`kPEPE`, `BTC-USD-PERP`, `NVDA_24_5-USD`, ...) map to a single canonical asset registry, and rates paid hourly or every 8 hours are converted to one annualized percentage, so values are directly comparable.
- **Heterogeneous APIs:** e.g. two-step lookups (market IDs => rates), a sliding-window rate limiter for an undocumented limit (01), and a short-lived WebSocket subscription run in parallel with a REST call (RISEx).
- **Failure handling:** typed errors to display in the front-end, flagging which exchange's API failed and why. If a fetch failed, the latest fetched value remains displayed.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Roadmap

- Funding history per asset
- FX conversion to support markets quoted outside USD
- Lending rates

## Contact

Telegram: [@eragyoza](https://t.me/eragyoza)
