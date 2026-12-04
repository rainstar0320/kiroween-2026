# Design — Blood Moon DCA

## Stack
Vite + React 18 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react`. Static SPA plus one serverless proxy.

## Real-data pipeline
1. `scripts/fetch-real-data.mjs` (run offline, commit the output)
   - CoinMetrics Community: daily BTC `PriceUSD`, `CapMVRVCur` since 2019-06-01.
   - `ma200_geo` = exp(mean of last 200 log prices) via log prefix sums.
   - BTC new-fit AHR999: `fit_today = p_ref² / (ma200_last · ahr_ref)` from 9992100.xyz; `fit(day) = fit_today · (age/last_age)^5.30` (age from 2009-01-03); `ahr = (p/ma200)·(p/fit)`.
   - Alternative.me full FGI history joined per day.
   - Output: `src/engine/realHistory.json` (weekly rows from 2020-01-01 + latest daily anchor) and `api/_anchors.ts` (fit constants + fallback anchor).
2. `/api/market` (BTC only) — `api/market.ts` (Vercel Function, Web signature) and the same `getMarket()` mounted as Vite dev/preview middleware.
   - Price: Binance BTCUSDT → OKX BTC-USDT → anchor. MVRV: `livePrice / (PriceUSD/CapMVRVCur)`. AHR999: `ahr_ref · (livePrice/ahr_ref_price)²` with the ref from 9992100.xyz. FGI: Alternative.me.

Scope: Bitcoin only. AHR999 is a BTC indicator, so the app ships no model for any other asset.
3. Frontend: `/api/market` first; on failure, direct Binance price + JSON anchor; on failure, anchor only. Source badges show which path served each field.

## Modules
| File | Job |
|---|---|
| `src/engine/strategy.ts` | Presets, `decide()` → `Decree`, fees, lot snap, floor, runway, Blood Moon raid |
| `src/engine/history.ts` | Typed access to `realHistory.json` |
| `src/engine/market.ts` | Live layers + Séance presets (real weeks) |
| `src/engine/backtest.ts` | Fixed vs Quant on real weekly data, max drawdown |
| `src/engine/portfolio.ts` | Trades, demo data, CSV, storage |
| `src/i18n.ts` | All EN / 中文 text |
| `src/components/GrimoireCard.tsx` | Ornate card frame (gold + regime borders, SVG corners, grain) |
| `src/components/Atmosphere.tsx` | Fog, embers, candles, wax seal |
| `src/components/Compass.tsx` | Alchemical astrolabe (3 rotating rune rings, gauges, bats, chains) |
| `src/components/TarotCard.tsx` | Regime tarot art with foil hover |

## Rules
- Iron Rule first: `mvrv >= sellT1` → `FOMO_CURSE`, buy = 0.
- Blood Moon raid: buy `1.75·budget + 0.15·reserve`, capped at cash on hand.
- Floor = 0.3 × peak holdings; sells clamped to `holdings − floor`.

## Motion
`--regime` and `--ember` are registered `@property` colors with a 500 ms transition, so every accent morphs together. `prefers-reduced-motion` stops all animation.
