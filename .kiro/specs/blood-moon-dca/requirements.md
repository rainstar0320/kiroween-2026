# Requirements — Blood Moon DCA

A haunted alchemical Bitcoin (BTC) DCA terminal. Zero backend, zero API keys, EN / 中文. BTC only: AHR999 is a Bitcoin indicator.

## R1 Strategy engine
- R1.1 Buy tier from AHR999: `< buyT1` Blood Moon 1.75x · `< buyT2` Twilight Harvest 1.0x · `<= buyT3` Waning Vigil 0.5x · `> buyT3` Silent Vigil 0x. Unspent budget goes to the Reserve Pool.
- R1.2 Sell tier from MVRV: `>= sellT1` 2% · `>= sellT2` 5% · `>= sellT3` 8% of holdings.
- R1.3 Iron Rule: when `MVRV >= sellT1`, regime is FOMO Curse (sell-only) regardless of AHR999; buy UI is visibly chained.
- R1.4 Sacred Vault Floor: 30% of peak holdings is never sellable. A sell above the sellable amount shows a seal warning that needs explicit confirmation.
- R1.5 Presets: Balanced (0.45/0.90/1.20, 2.0/2.3/2.6), Conservative (0.40/0.85/1.15, 1.9/2.2/2.5), Blood Hunter (0.50/0.95/1.25, 2.2/2.6/3.0).
- R1.6 Reserve runway = reserve ÷ (1.75 × weekly budget), in weeks.
- R1.7 0.1% spot fee; lot snapping to 0.00001 BTC (round down).
- R1.8 Output is structured (codes + numbers); text comes only from `i18n.ts`.

## R2 Market data
- R2.1 Single asset: BTC. Saved data with other assets is filtered out on load.
- R2.2 LIVE: `/api/market` proxy (Binance/OKX price, CoinMetrics MVRV, 9992100.xyz AHR999, Alternative.me FGI). Fallback: direct Binance + real anchor, then anchor only. Show source badges.
- R2.3 SÉANCE: presets are real weeks (2022-11-16 FTX Blood Moon, 2024-08-07 Yen-Crash Twilight, 2021-11-10 Peak FOMO Curse); sliders for AHR999, MVRV, FGI.

## R3 Backtester
- R3.1 Real weekly 2020–2026 data from CoinMetrics + 9992100.xyz anchor; no synthetic data.
- R3.2 Compare Blind Fixed DCA vs Blood Moon Quant DCA. Blood Moon weeks deploy `1.75·budget + 0.15·reserve`.
- R3.3 Glowing dual-line SVG chart with hover tooltip; metrics: Final Value, Avg Cost, Reserve Cash, Max Drawdown, Outperformance %.

## R6 Visuals
- R6.1 Gothic fonts (Cinzel Decorative, Cinzel, Noto Serif SC, Inter, JetBrains Mono).
- R6.2 GrimoireCard frames, Atmosphere (fog, embers, candles), astrolabe, regime tarot cards, wax seal.
- R6.3 Regime changes morph all accents in 500 ms.

## R4 Portfolio Crypt
- R4.1 Demo portfolio on first load; "Reset Demo" and "Clear Vault".
- R4.2 Add Buy/Sell (floor-protected), delete, CSV export/import. Persist in `localStorage`.
- R4.3 "Seal Today's Decree" modal with today's exact action.

## R5 UX
- R5.1 Default `en`; `EN / 中文` toggle in the top bar, persisted.
- R5.2 Palette: `#09090D`, `#12121A`, `#E11D48`, `#8B5CF6`, `#F59E0B`, `#F3F0E6`; `tabular-nums` on numbers.
- R5.3 Inline SVG eclipse compass reflects regime. Optional Web Audio chimes, muted by default.
- R5.4 `npm run dev` and `npm run build` succeed.
