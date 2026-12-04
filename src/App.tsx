import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TopBar from './components/TopBar';
import Compass, { CompassReadout } from './components/Compass';
import MarketPanel, { type SeanceInputs } from './components/MarketPanel';
import DecreePanel from './components/DecreePanel';
import Backtest from './components/Backtest';
import Crypt from './components/Crypt';
import GrimoireCard from './components/GrimoireCard';
import Atmosphere from './components/Atmosphere';
import Radar from './components/Radar';
import RitualDrawer from './components/RitualDrawer';
import { DecreeModal, TradeModal } from './components/Modals';
import { PRESETS, REGIME_COLOR, decide, regimeOf, sellableQty, type PresetId, type Regime, type Thresholds } from './engine/strategy';
import { anchorSnapshot, fetchLive, nearestWeek, seancePoint, type MarketSnapshot, type Mode, type SeanceId } from './engine/market';
import { runBacktest, type BtPoint, type BtWindow } from './engine/backtest';
import { DEMO_RESERVE, demoTrades, load, position, save, type Trade } from './engine/portfolio';
import { DICTS, type Lang } from './i18n';
import { REGIME_SFX, play, setSfxEnabled, setWind, unlockAudio, type Sfx } from './audio';
import { useOnChange, useStableCallback } from './hooks';

const LANG_KEY = 'bmdca.lang';
const AUDIO_KEY = 'bmdca.audio';
const RITUAL_KEY = 'bmdca.ritual';

const EMBER: Record<Regime, string> = {
  BLOOD_MOON: '#fb7185',
  TWILIGHT: '#a78bfa',
  WANING: '#e2e8f0',
  SILENT: '#cbd5e1',
  FOMO_CURSE: '#fbbf24',
};

/** Real cycle milestones for the replay (nearest weekly observation is used). */
const MILESTONES = [
  '2020-03-18', '2020-10-21', '2021-02-17', '2021-04-14', '2021-07-21', '2021-11-10', '2022-06-22', '2022-11-16',
  '2023-10-25', '2024-03-13', '2024-08-07', '2024-12-18', '2025-10-08', '2026-06-03', '9999-12-31',
];

function seanceInputs(id: SeanceId): SeanceInputs {
  const p = seancePoint(id);
  return { price: p.price, ahr: p.ahr, mvrv: p.mvrv, fgi: p.fgi ?? 50, change24h: 0 };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...(JSON.parse(raw) as T) } : fallback;
  } catch {
    return fallback;
  }
}

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

type Seq = 'replay' | 'tour' | null;

export default function App() {
  const saved = useMemo(() => load(), []);
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en'));
  const [mode, setMode] = useState<Mode>('LIVE');
  const [preset, setPreset] = useState<PresetId>(saved && (saved.preset in PRESETS || saved.preset === 'custom') ? (saved.preset as PresetId) : 'balanced');
  const [custom, setCustom] = useState<Thresholds>(() => readJson(RITUAL_KEY, { ...PRESETS.balanced }));
  const [budget, setBudget] = useState<number>(saved?.budget ?? 100);
  const [reserve, setReserve] = useState<number>(saved?.reserve ?? DEMO_RESERVE);
  const [trades, setTrades] = useState<Trade[]>(saved?.trades ?? demoTrades());
  const [live, setLive] = useState<MarketSnapshot>(() => anchorSnapshot());
  const [loading, setLoading] = useState(true);
  const [activeSeance, setActiveSeance] = useState<SeanceId | null>('ftx2022');
  const [seance, setSeance] = useState<SeanceInputs>(() => seanceInputs('ftx2022'));
  const [seanceDay, setSeanceDay] = useState<string | null>(() => seancePoint('ftx2022').day);
  const [audio, setAudioPrefs] = useState(() => readJson(AUDIO_KEY, { sfx: true, wind: false }));
  const [showDecree, setShowDecree] = useState(false);
  const [showTrade, setShowTrade] = useState(false);
  const [showRitual, setShowRitual] = useState(false);
  const [btWin, setBtWin] = useState<BtWindow>('full');
  const [cursorDay, setCursorDay] = useState<string | null>(null);
  const [seq, setSeq] = useState<Seq>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const timers = useRef<number[]>([]);
  const seqRef = useRef<Seq>(null);

  const d = DICTS[lang];
  const t: Thresholds = preset === 'custom' ? custom : PRESETS[preset];

  // ---------- persistence ----------
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.dataset.lang = lang;
  }, [lang]);
  useEffect(() => save({ trades, reserve, budget, preset }), [trades, reserve, budget, preset]);
  useEffect(() => localStorage.setItem(RITUAL_KEY, JSON.stringify(custom)), [custom]);
  useEffect(() => {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(audio));
    setSfxEnabled(audio.sfx);
  }, [audio]);
  useEffect(() => {
    // The wind pad needs a gesture to start, so never auto-start it on load.
    if (audio.wind) setAudioPrefs((a) => ({ ...a, wind: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- scripted sequences (replay / tour) ----------
  const cancelSeq = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    seqRef.current = null;
    setSeq(null);
  }, []);
  const runSeq = useCallback(
    (name: Exclude<Seq, null>, steps: [number, () => void][]) => {
      cancelSeq();
      seqRef.current = name;
      setSeq(name);
      for (const [at, fn] of steps) timers.current.push(window.setTimeout(fn, at));
      const end = Math.max(...steps.map(([at]) => at)) + 400;
      timers.current.push(window.setTimeout(() => cancelSeq(), end));
    },
    [cancelSeq],
  );

  // ---------- global input: click SFX, cancel sequences, shortcuts ----------
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      unlockAudio();
      const target = e.target as Element | null;
      if (seqRef.current && !target?.closest('[data-seq-toggle]')) cancelSeq();
      const el = target?.closest('button, select, a, [role="button"], input[type="checkbox"]');
      if (!el || (el as HTMLButtonElement).disabled) return;
      const kind = el.getAttribute('data-sfx');
      if (kind === 'none') return;
      play((kind as Sfx) || 'tick');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDecree(false);
        setShowTrade(false);
        setShowRitual(false);
        if (seqRef.current) cancelSeq();
        return;
      }
      if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        setAudioPrefs((a) => ({ ...a, sfx: !a.sfx }));
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [cancelSeq]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  function setSfx(on: boolean) {
    setAudioPrefs((a) => ({ ...a, sfx: on }));
  }
  function toggleWind(on: boolean) {
    unlockAudio();
    setWind(on);
    setAudioPrefs((a) => ({ ...a, wind: on }));
  }

  // ---------- live data (abortable, StrictMode-safe) ----------
  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    fetchLive(ctl.signal)
      .then((snap) => {
        if (!ctl.signal.aborted) setLive(snap);
      })
      .catch(() => {
        /* aborted or offline: keep the real anchor */
      })
      .finally(() => {
        if (!ctl.signal.aborted) setLoading(false);
      });
    return () => ctl.abort();
  }, [refreshTick]);

  const market: MarketSnapshot =
    mode === 'LIVE'
      ? live
      : {
          price: seance.price,
          ahr: seance.ahr,
          mvrv: seance.mvrv,
          fgi: seance.fgi,
          change24h: seance.change24h,
          realizedPrice: seance.price / seance.mvrv,
          via: 'seance',
          day: seanceDay ?? undefined,
          sources: { price: 'coinmetrics', mvrv: 'coinmetrics', ahr: '9992100', fgi: 'alternative.me' },
        };

  const pos = useMemo(() => position(trades), [trades]);
  const decree = useMemo(
    () =>
      decide({
        price: market.price,
        ahr: market.ahr,
        mvrv: market.mvrv,
        weeklyBudget: budget,
        thresholds: t,
        holdings: pos.holdings,
        peakHoldings: pos.peak,
        reserve,
      }),
    [market.price, market.ahr, market.mvrv, budget, t, pos, reserve],
  );
  const bt = useMemo(() => runBacktest(Math.max(budget, 1), t, btWin), [budget, t, btWin]);

  // ---------- regime morph: colors + sound ----------
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--regime', REGIME_COLOR[decree.regime]);
    root.setProperty('--ember', EMBER[decree.regime]);
  }, [decree.regime]);
  useOnChange(decree.regime, (next) => play(REGIME_SFX[next]));

  // ---------- actions ----------
  function projectWeek(p: { day: string; price: number; ahr: number; mvrv: number; fgi: number | null }) {
    setMode('SEANCE');
    setActiveSeance(null);
    setSeance({ price: p.price, ahr: p.ahr, mvrv: p.mvrv, fgi: p.fgi ?? 50, change24h: 0 });
    setSeanceDay(p.day);
    setCursorDay(p.day);
  }
  function pickWeek(p: BtPoint) {
    if (seqRef.current) cancelSeq();
    projectWeek(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function toggleReplay() {
    if (seqRef.current === 'replay') return cancelSeq();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const step = 680;
    runSeq(
      'replay',
      MILESTONES.map((day, i) => [i * step, () => projectWeek(nearestWeek(day))] as [number, () => void]),
    );
  }
  function toggleTour() {
    if (seqRef.current === 'tour') return cancelSeq();
    setShowDecree(false);
    setShowTrade(false);
    setShowRitual(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const liveBlood = regimeOf(live.ahr, live.mvrv, t) === 'BLOOD_MOON';
    runSeq('tour', [
      [
        0,
        () => {
          if (liveBlood) setMode('LIVE');
          else applySeance('ftx2022');
        },
      ],
      [2800, () => applySeance('peak2021')],
      [5800, () => setShowDecree(true)],
      [8400, () => undefined],
    ]);
  }
  function applySeance(id: SeanceId) {
    setMode('SEANCE');
    setActiveSeance(id);
    setSeance(seanceInputs(id));
    setSeanceDay(seancePoint(id).day);
    setCursorDay(seancePoint(id).day);
  }
  // Stable identities so the memoized Backtest / Crypt only re-render on real data changes.
  const onPick = useStableCallback(pickWeek);
  const onReplay = useStableCallback(toggleReplay);
  const onResetDemo = useStableCallback(resetDemo);
  function resetDemo() {
    setTrades(demoTrades());
    setReserve(DEMO_RESERVE);
    setBudget(100);
    setPreset('balanced');
  }
  function editRitual(next: Thresholds) {
    setCustom(next);
    setPreset('custom');
  }
  function openRitual() {
    if (preset !== 'custom') setCustom({ ...t });
    setShowRitual(true);
  }
  function executeTrade(trade: Trade, reserveDelta: number) {
    setTrades((prev) => [...prev, trade]);
    setReserve((r) => Math.max(0, r + reserveDelta));
    setShowTrade(false);
    play('coin');
  }

  const ahrLabel = d.market.ahr;

  return (
    <div className="min-h-screen relative">
      <Atmosphere />
      <div className="relative z-10">
        <TopBar
          d={d}
          lang={lang}
          setLang={setLang}
          mode={mode}
          setMode={(m) => {
            setMode(m);
            if (m === 'LIVE') setCursorDay(null);
          }}
          sfx={audio.sfx}
          setSfx={setSfx}
          wind={audio.wind}
          setWind={toggleWind}
          touring={seq === 'tour'}
          onTour={toggleTour}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 space-y-6">
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <GrimoireCard
                num={d.sections.astrolabe.num}
                title={d.sections.astrolabe.title}
                right={
                  <span className="text-[11px] font-semibold font-display tracking-wider ease-regime" style={{ color: 'var(--regime)' }}>
                    {d.regimes[decree.regime].name}
                    {mode === 'SEANCE' && seanceDay ? <span className="num text-ash font-normal"> · {seanceDay}</span> : null}
                  </span>
                }
                className="h-full"
              >
                <Compass ahr={market.ahr} mvrv={market.mvrv} regime={decree.regime} t={t} ahrLabel={ahrLabel} />
                <CompassReadout ahr={market.ahr} mvrv={market.mvrv} fgi={market.fgi} d={d} ahrLabel={ahrLabel} />
                <Radar d={d} price={market.price} ahr={market.ahr} mvrv={market.mvrv} t={t} />
              </GrimoireCard>
            </div>
            <div className="lg:col-span-7">
              <DecreePanel
                d={d}
                lang={lang}
                decree={decree}
                budget={budget}
                mvrv={market.mvrv}
                onSeal={() => setShowDecree(true)}
                onExecute={() => setShowTrade(true)}
              />
            </div>
          </div>

          <MarketPanel
            d={d}
            mode={mode}
            market={market}
            loading={loading}
            onRefresh={() => setRefreshTick((n) => n + 1)}
            seance={seance}
            setSeance={(s) => {
              setActiveSeance(null);
              setSeanceDay(null);
              setCursorDay(null);
              setSeance(s);
            }}
            activeSeance={activeSeance}
            onSeance={applySeance}
            budget={budget}
            setBudget={setBudget}
            reserve={reserve}
            setReserve={setReserve}
            preset={preset}
            setPreset={setPreset}
            t={t}
            onRitual={openRitual}
          />

          <Backtest
            d={d}
            budget={budget}
            t={t}
            win={btWin}
            setWin={setBtWin}
            onPick={onPick}
            replaying={seq === 'replay'}
            onReplay={onReplay}
            cursorDay={mode === 'SEANCE' ? cursorDay : null}
          />

          <Crypt
            d={d}
            price={market.price}
            regime={decree.regime}
            trades={trades}
            setTrades={setTrades}
            onResetDemo={onResetDemo}
            floor={t.floor}
            reserve={reserve}
          />

          <footer className="text-center text-[11px] text-ash py-4 font-display tracking-[0.2em]">
            ☽ {d.footer} · CoinMetrics · 9992100.xyz · Binance · Alternative.me ☾
          </footer>
        </main>
      </div>

      {seq && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] badge text-xs py-1.5 px-4 bg-obsidian/90 shadow-[0_0_20px_-6px_var(--regime)] fade-up pointer-events-none">
          {seq === 'tour' ? `✦ ${d.tour.running}` : `${d.replay.start.replace('▶ ', '')} · ${cursorDay ?? ''}`}
        </div>
      )}

      {showDecree && (
        <DecreeModal
          d={d}
          lang={lang}
          decree={decree}
          budget={budget}
          fgi={market.fgi}
          ahr={market.ahr}
          mvrv={market.mvrv}
          alpha={{ out: bt.outperformance, dd: bt.quant.maxDrawdown }}
          onClose={() => setShowDecree(false)}
        />
      )}
      {showTrade && <TradeModal d={d} decree={decree} sellable={sellableQty(pos.holdings, pos.peak, t.floor)} onConfirm={executeTrade} onClose={() => setShowTrade(false)} />}
      {showRitual && <RitualDrawer d={d} t={t} onChange={editRitual} onClose={() => setShowRitual(false)} />}
    </div>
  );
}
