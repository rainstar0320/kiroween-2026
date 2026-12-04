# Tasks — Blood Moon DCA

- [x] 1. Spec files; `.kiro` not ignored
- [x] 2. Scaffold Vite + React + TS + Tailwind v4 + lucide-react
- [x] 3. `strategy.ts`: presets, decide(), fee, lot snap, floor, runway (R1)
- [x] 4. `portfolio.ts`: trades, demo, CSV, storage (R4)
- [x] 5. `i18n.ts`: EN / 中文 (R5.1)
- [x] 6. Real data: `scripts/fetch-real-data.mjs` → `realHistory.json` + `api/_anchors.ts`; delete synthetic `data.ts`
- [x] 7. Live proxy: `api/market.ts` + Vite middleware; frontend 3-layer fallback; source badges
- [x] 8. Backtest on real data; Blood Moon raid; max drawdown
- [x] 9. Visual overhaul: fonts, GrimoireCard, Atmosphere, Astrolabe, TarotCard, wax seal, 500 ms morph
- [x] 10. `npm run build` passes

## Round 3 — Master Polish
- [x] 11. Chain slam-lock / unseal (`ChainLock.tsx`), tarot 3D flip + levitation + sheen, faster astrolabe rings, spring needle, visible fog and embers, wax-seal slam with ripples
- [x] 12. `audio.ts` rewritten: no drone; synthesized tick, harp, chains+clank, bell, glass, coin, gong, seal; optional wind pad (off)
- [x] 13. Fonts: Cinzel 600–800, Cormorant Garamond, JetBrains Mono, ZCOOL XiaoWei, Noto Serif SC 600–900; `html[data-lang]` switch; metallic gradient titles; tarot altar pedestal
- [x] 14. Collector's Decree Card on native canvas (3:4 poster, 16:9 X card), PNG download, copy X post, X intent link (`src/card.ts`)
- [x] 15. Trigger Price Radar, Execute Today's Decree (pre-filled trade + reserve flow), Custom Ritual drawer (thresholds, floor %, raid %)

## Round 4 — Final Master Polish
- [x] 16. QA fixes: Radar 6-pill grid, compact drawer header, poster footer inset + mixed-script tokenizer (`src/textwrap.ts`), 54vh card preview, zh mottos, localized aria-labels
- [x] 17. Backtest time-travel click, ▶ Replay Cycle, entry-window tabs (full / 2021 peak / 2022 bottom / last 2y)
- [x] 18. FOMO temptation click (rattle, padlock shake, sparks, chains SFX, toast), ✦ Demo Tour, Crypt Cost-vs-Market bar + allocation donut (`VaultViz.tsx`)
- [x] 19. Slider clears preset + soft tick, `useAnimatedNumber`, Esc / M shortcuts, compact TopBar, abortable live fetch with loading label

## Round 5 — BTC-only scope
- [x] 20. Make the app Bitcoin-only everywhere: data script, `realHistory.json`, `api/_anchors.ts`, `api/market.ts`, engine, UI, i18n, docs; old saved non-BTC trades are filtered on load
