import { AlertTriangle, Lock, ShieldCheck, TrendingDown, TrendingUp, Hourglass, Swords } from 'lucide-react';
import type { Decree } from '../engine/strategy';
import { decreeText, fmtQty, fmtUsd, tarotOf, type Dict, type Lang } from '../i18n';
import { useEffect, useState } from 'react';
import { useExit } from '../hooks';
import { play } from '../audio';
import GrimoireCard from './GrimoireCard';
import TarotCard from './TarotCard';
import ChainLock from './ChainLock';
import { Candle, WaxSeal } from './Atmosphere';

interface Props {
  d: Dict;
  lang: Lang;
  decree: Decree;
  budget: number;
  onSeal: () => void;
  onExecute: () => void;
  mvrv: number;
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm py-0.5">
      <span className="text-ash">{k}</span>
      <span className="num text-bone">{v}</span>
    </div>
  );
}

/** Stone pedestal with glowing runes under the tarot card. */
function Pedestal() {
  return (
    <svg viewBox="0 0 240 60" className="w-full -mt-3" aria-hidden>
      <defs>
        <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2433" />
          <stop offset="100%" stopColor="#0d0b12" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="14" rx="100" ry="9" style={{ fill: 'var(--regime)' }} opacity="0.35" className="glow-pulse" />
      <path d="M24 14 H216 L204 30 H36 Z" fill="url(#stone)" stroke="#C9A24B" strokeOpacity="0.7" />
      <path d="M44 30 H196 L190 48 H50 Z" fill="url(#stone)" stroke="#C9A24B" strokeOpacity="0.5" />
      <path d="M30 48 H210 V56 H30 Z" fill="#0b090f" stroke="#C9A24B" strokeOpacity="0.6" />
      <text x="120" y="26" textAnchor="middle" fontSize="9" letterSpacing="6" className="glyph glow-pulse" style={{ fill: 'var(--regime)' }}>
        ☉ ☽ ☿ ♀ ♂ ♃ ♄
      </text>
      <text x="120" y="43" textAnchor="middle" fontSize="8" letterSpacing="8" fill="#C9A24B" className="glyph">
        🜁 🜂 🜃 🜄
      </text>
    </svg>
  );
}

export default function DecreePanel({ d, lang, decree: x, budget, onSeal, onExecute, mvrv }: Props) {
  const [tempt, setTempt] = useState(0);
  const [toast, setToast] = useState(false);
  useEffect(() => {
    if (!tempt) return;
    setToast(true);
    const id = window.setTimeout(() => setToast(false), 3200);
    return () => window.clearTimeout(id);
  }, [tempt]);
  function onTempt() {
    if (x.regime !== 'FOMO_CURSE') return;
    play('chains');
    setTempt((n) => n + 1);
  }
  const r = d.regimes[x.regime];
  const text = decreeText(lang, x, budget);
  const chained = x.regime === 'FOMO_CURSE';
  const chain = useExit(chained, 650);
  const tarot = d.tarot[tarotOf(x.regime)];

  return (
    <GrimoireCard
      num={d.sections.decree.num}
      title={d.sections.decree.title}
      right={<span className="text-[11px] num text-ash">{new Date().toISOString().slice(0, 10)}</span>}
      className="h-full"
    >
      <div className="grid md:grid-cols-[minmax(230px,280px)_1fr] gap-6 items-center">
        {/* Altar: candles, aura, levitating tarot, pedestal, arcana title */}
        <div className="relative flex flex-col items-center justify-center self-stretch py-2">
          <div className="absolute inset-0 altar-aura" />
          <div className="relative flex items-end justify-center gap-1 w-full">
            <Candle height={64} className="hidden sm:block shrink-0 mb-6" />
            <div className="w-[200px] sm:w-[220px]">
              <TarotCard regime={x.regime} d={d} />
            </div>
            <Candle height={84} className="hidden sm:block shrink-0 mb-6" />
          </div>
          <div className="relative w-[240px]">
            <Pedestal />
          </div>
          <div className="relative text-center mt-1">
            <div className="font-display text-xs tracking-[0.35em] metal-gold">{tarot.num}</div>
            <div className="font-display text-base tracking-[0.18em] metal-gold">{tarot.name}</div>
          </div>
        </div>

        <div className="space-y-4 min-w-0">
          <div className="fade-up" key={x.regime}>
            <div className="text-[11px] uppercase tracking-[0.3em] ease-regime font-display" style={{ color: 'var(--regime)' }}>
              {r.tag}
            </div>
            <div className="font-deco font-zh-bold text-4xl sm:text-5xl tracking-wide mt-1 metal-regime leading-tight">{r.name}</div>
            <p className="text-ash italic text-base mt-1 font-poem">{r.omen}</p>
          </div>

          <p className="text-[15px] text-bone leading-snug border-l-2 pl-3 ease-regime" style={{ borderColor: 'var(--regime)' }}>
            {text.headline}
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {/* Buy altar */}
            <div
              key={chained ? 'locked' : 'free'}
              className={`rounded border p-3 relative overflow-hidden min-h-[132px] ${chained ? 'border-orange-500/60 impact-shake cursor-not-allowed' : 'border-gold/20 bg-black/25'}`}
              onClick={onTempt}
              data-sfx={chained ? 'none' : undefined}
              role={chained ? 'button' : undefined}
              aria-label={chained ? d.decree.chained : undefined}
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold mb-1.5 font-display tracking-wider">
                <TrendingUp className="h-4 w-4 text-emerald-400" /> {d.decree.buy}
                <span className="ml-auto num text-xs text-ash">×{x.buyMultiplier.toFixed(2)}</span>
              </div>
              <div className={chained ? 'opacity-30 blur-[1px]' : ''}>
                <Row k="BTC" v={fmtQty(x.buyQty)} />
                <Row k="USDT" v={fmtUsd(x.buyQuote, 2)} />
                <Row k={d.decree.fee} v={fmtUsd(chained ? 0 : x.fee, 2)} />
                <Row k={d.decree.toReserve} v={(x.reserveAdd >= 0 ? '+' : '') + fmtUsd(x.reserveAdd, 2)} />
              </div>
              {chain.mounted && (
                <div key={tempt} className={`absolute inset-0 ${tempt ? 'rattle' : ''}`}>
                  <ChainLock leaving={chain.leaving} flash={tempt > 0} />
                </div>
              )}
              {chained && <div className="absolute bottom-1.5 inset-x-0 text-center text-[11px] font-semibold text-orange-300 drop-shadow">{d.decree.chained}</div>}
            </div>

            <div className={`rounded border p-3 ${x.sellTier > 0 ? 'border-orange-500/60 bg-orange-500/5' : 'border-gold/20 bg-black/25'}`}>
              <div className="flex items-center gap-1.5 text-sm font-semibold mb-1.5 font-display tracking-wider">
                <TrendingDown className="h-4 w-4 text-orange-400" /> {d.decree.sell}
                <span className="ml-auto num text-xs text-ash">
                  {d.decree.tier} {x.sellTier > 0 ? `${x.sellTier} · ${(x.sellPct * 100).toFixed(0)}%` : d.decree.none}
                </span>
              </div>
              <Row k="BTC" v={fmtQty(x.sellQty)} />
              <Row k="USDT" v={fmtUsd(x.sellProceeds, 2)} />
              <Row k={`${d.decree.floor} (${Math.round(x.floorRatio * 100)}%)`} v={fmtQty(x.floorQty)} />
              <Row k={d.decree.sellable} v={fmtQty(x.sellableQty)} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5 text-ash">
              <Hourglass className="h-4 w-4 text-amber" /> {d.decree.runway}
              <b className="num text-bone">
                {x.runwayWeeks.toFixed(1)} {d.decree.weeks}
              </b>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ash">
              <ShieldCheck className="h-4 w-4 text-spectral" /> {d.decree.floor}
              <b className="num text-bone">
                {fmtQty(x.floorQty)} BTC
              </b>
            </span>
          </div>

          <ul className="text-xs text-ash space-y-0.5">
            {text.lines.map((l) => (
              <li key={l}>✦ {l}</li>
            ))}
          </ul>

          {(text.warnings.length > 0 || chained) && (
            <div className="space-y-1">
              {chained && (
                <div className="text-xs text-orange-300 flex items-start gap-1.5">
                  <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {d.decree.ironRule}
                </div>
              )}
              {text.warnings.map((w) => (
                <div key={w} className="text-xs text-amber flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {w}
                </div>
              ))}
            </div>
          )}

          {toast && chained && (
            <div className="fixed left-1/2 bottom-8 z-50 -translate-x-1/2 max-w-md w-[90vw] fade-up grimoire py-3 px-5 text-center" role="alert" style={{ boxShadow: 'inset 0 0 0 4px #0c0a10, inset 0 0 0 5px #F9731699, 0 0 50px -10px #F97316' }}>
              <div className="font-display text-xs tracking-[0.3em] text-orange-300 mb-1">⛓ {d.regimes.FOMO_CURSE.name}</div>
              <div className="font-poem italic text-base text-bone">{d.tempt(mvrv.toFixed(2))}</div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-2">
            <button className="btn btn-blood justify-center py-2.5 text-sm font-semibold gap-2.5" onClick={onSeal} data-sfx="seal">
              <WaxSeal size={26} /> {d.decree.seal}
            </button>
            <button className="btn justify-center py-2.5 text-sm font-semibold font-display tracking-wider border-gold/60" onClick={onExecute} data-sfx="harp">
              <Swords className="h-4 w-4 text-gold" /> {d.execute.button}
            </button>
          </div>
        </div>
      </div>
    </GrimoireCard>
  );
}
