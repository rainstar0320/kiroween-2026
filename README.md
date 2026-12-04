# Blood Moon DCA · 血月炼金罗盘

Kiroween 2026 · Costume Contest. A haunted alchemical Bitcoin (BTC) DCA terminal on real data. BTC only, because AHR999 is a Bitcoin indicator. No API keys, EN / 中文.

```bash
npm install
node scripts/fetch-real-data.mjs   # refresh real history + anchors
npm run dev                        # /api/market served by Vite middleware
npm run build
```

## Data sources
- [CoinMetrics Community API](https://community-api.coinmetrics.io/v4): daily `PriceUSD`, `CapMVRVCur`
- [9992100.xyz](https://9992100.xyz/btc/data/v28/core.json): BTC new-fit AHR999 anchor
- [Binance](https://data-api.binance.vision) / OKX: live price
- [Alternative.me](https://api.alternative.me/fng/): Fear & Greed

## Layout
- `scripts/fetch-real-data.mjs` → `src/engine/realHistory.json`, `api/_anchors.ts`
- `api/market.ts`: `/api/market`, live BTC (Vercel Function + Vite middleware)
- `src/engine/`: strategy, market, history, backtest, portfolio
- `src/components/`: GrimoireCard, Atmosphere, Compass (astrolabe), TarotCard, panels

Spec: `.kiro/specs/blood-moon-dca/`. Not financial advice.
