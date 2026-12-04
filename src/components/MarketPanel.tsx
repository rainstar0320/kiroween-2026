import { RefreshCw, Skull, Flame, Sunset, Database, SlidersHorizontal } from 'lucide-react';
import { PRESET_IDS, type PresetId, type Thresholds } from '../engine/strategy';
import { SEANCE_IDS, seancePoint, type MarketSnapshot, type Mode, type SeanceId, type SourceId } from '../engine/market';
import { fearLabel, fmtUsd, type Dict } from '../i18n';
import GrimoireCard from './GrimoireCard';
import { play } from '../audio';
import { useAnimatedNumber } from '../hooks';

export interface SeanceInputs {
  price: number;
  ahr: number;
  mvrv: number;
  fgi: number;
  change24h: number;
}

interface Props {
  d: Dict;
  mode: Mode;
  market: MarketSnapshot;
  loading: boolean;
  onRefresh: () => void;
  seance: SeanceInputs;
  setSeance: (s: SeanceInputs) => void;
  activeSeance: SeanceId | null;
  onSeance: (id: SeanceId) => void;
  budget: number;
  setBudget: (n: number) => void;
  reserve: number;
  setReserve: (n: number) => void;
  preset: PresetId;
  setPreset: (p: PresetId) => void;
  t: Thresholds;
  onRitual: () => void;
}

const SEANCE_ICON = { ftx2022: Skull, twilight2024: Sunset, peak2021: Flame } as const;

function Stat({ label, value, sub, tone, src }: { label: string; value: string; sub?: string; tone?: string; src?: string }) {
  return (
    <div className="stat">
      <div className="stat-label flex justify-between gap-1">
        <span>{label}</span>
        {src && <span className="text-gold/70 normal-case tracking-normal">{src}</span>}
      </div>
      <div className={`num text-lg leading-tight ${tone ?? 'text-bone'}`}>{value}</div>
      {sub && <div className="text-[10px] text-ash mt-0.5">{sub}</div>}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <div className="flex justify-between text-xs text-ash mb-1">
        <span>{label}</span>
        <span className="num text-bone">{value.toFixed(step < 1 ? 3 : 0)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => { play('soft'); onChange(Number(e.target.value)); }} />
    </label>
  );
}

export default function MarketPanel(p: Props) {
  const { d, market: m } = p;
  const up = m.change24h >= 0;
  const aPrice = useAnimatedNumber(m.price);
  const aAhr = useAnimatedNumber(m.ahr);
  const aMvrv = useAnimatedNumber(m.mvrv);
  const s = d.sources;
  const src = (id: SourceId) => s[id];
  const ahrLabel = d.market.ahr;
  const via = p.loading && m.via === 'anchor' ? d.loading : m.via === 'proxy' ? s.viaProxy : m.via === 'direct' ? s.viaDirect : m.via === 'seance' ? s.viaSeance : s.viaAnchor;
  const uniq = Array.from(new Set([m.sources.price, m.sources.mvrv, m.sources.ahr, m.sources.fgi].filter((x) => x !== 'none')));

  return (
    <GrimoireCard
      num={d.sections.observatory.num}
      title={p.mode === 'LIVE' ? d.sections.observatory.title : d.market.seanceTitle}
      right={
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="badge">
            <Database className="h-3 w-3" /> {via}
            {m.day ? ` · ${m.day}` : ''}
          </span>
          {uniq.map((id) => (
            <span key={id} className="badge">
              {src(id)}
            </span>
          ))}
          {p.mode === 'LIVE' && (
            <button className="btn px-2 py-1" onClick={p.onRefresh} disabled={p.loading} aria-label={d.market.refresh} title={d.market.refresh}>
              <RefreshCw className={`h-3.5 w-3.5 ${p.loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <Stat label={`BTC ${d.market.price}`} value={fmtUsd(aPrice, 0)} src={src(m.sources.price)} />
          <Stat label={d.market.change} value={(up ? '+' : '') + m.change24h.toFixed(2) + '%'} tone={up ? 'text-emerald-400' : 'text-blood'} />
          <Stat label={ahrLabel} value={aAhr.toFixed(3)} src={src(m.sources.ahr)} />
          <Stat label={d.market.mvrv} value={aMvrv.toFixed(3)} src={src(m.sources.mvrv)} />
          <Stat label={d.market.realized} value={fmtUsd(m.realizedPrice, 0)} src={src(m.sources.mvrv)} />
          <Stat label={d.market.fgi} value={String(m.fgi)} sub={fearLabel(d, m.fgi)} src={src(m.sources.fgi)} />
        </div>
        <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-blood via-amber to-emerald-500 relative">
          <div className="absolute -top-1 h-3.5 w-1 rounded bg-bone shadow transition-all duration-500" style={{ left: `calc(${m.fgi}% - 2px)` }} />
        </div>

        {p.mode === 'SEANCE' && (
          <div className="space-y-3 fade-up">
            <p className="text-[11px] text-spectral">{d.market.seanceHint}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SEANCE_IDS.map((id) => {
                const Icon = SEANCE_ICON[id];
                const active = p.activeSeance === id;
                const pt = seancePoint(id);
                return (
                  <button
                    key={id}
                    onClick={() => p.onSeance(id)}
                    data-sfx="harp"
                    className={`text-left rounded border px-3 py-2 transition duration-500 ${
                      active ? 'border-[var(--regime)] bg-[color-mix(in_srgb,var(--regime)_14%,transparent)] shadow-[0_0_18px_-6px_var(--regime)]' : 'border-gold/20 bg-black/25 hover:border-gold/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-semibold font-display">
                      <Icon className="h-4 w-4" />
                      {d.market.seances[id].name}
                    </div>
                    <div className="text-[11px] text-ash mt-0.5">{d.market.seances[id].desc}</div>
                    <div className="num text-[10px] text-gold/80 mt-1">
                      {pt.day} · {fmtUsd(pt.price)} · AHR {pt.ahr.toFixed(2)} · MVRV {pt.mvrv.toFixed(2)}
                      {pt.fgi != null ? ` · FGI ${pt.fgi}` : ''}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
              <Slider label={ahrLabel} value={p.seance.ahr} min={0.1} max={3} step={0.005} onChange={(ahr) => p.setSeance({ ...p.seance, ahr })} />
              <Slider label="MVRV" value={p.seance.mvrv} min={0.4} max={4} step={0.005} onChange={(mvrv) => p.setSeance({ ...p.seance, mvrv })} />
              <Slider label={d.market.fgi} value={p.seance.fgi} min={0} max={100} step={1} onChange={(fgi) => p.setSeance({ ...p.seance, fgi })} />
              <label className="block">
                <div className="text-xs text-ash mb-1">
                  BTC {d.market.price}
                </div>
                <input className="field" type="number" min={1} value={p.seance.price} onChange={(e) => p.setSeance({ ...p.seance, price: Math.max(0, Number(e.target.value)) })} />
              </label>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gold/15">
          <label className="block">
            <div className="text-[11px] text-ash mb-1">{d.market.budget} (USDT)</div>
            <input className="field" type="number" min={0} step={10} value={p.budget} onChange={(e) => p.setBudget(Math.max(0, Number(e.target.value)))} />
          </label>
          <label className="block">
            <div className="text-[11px] text-ash mb-1">{d.market.reserve} (USDT)</div>
            <input className="field" type="number" min={0} step={50} value={Math.round(p.reserve * 100) / 100} onChange={(e) => p.setReserve(Math.max(0, Number(e.target.value)))} />
          </label>
          <label className="block">
            <div className="text-[11px] text-ash mb-1">{d.strategy}</div>
            <select className="field" value={p.preset} onChange={(e) => { play('harp'); p.setPreset(e.target.value as PresetId); }}>
              {([...PRESET_IDS, 'custom'] as PresetId[]).map((id) => (
                <option key={id} value={id}>
                  {d.presets[id]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 -mt-1">
          <div className="num text-[10px] text-ash">
            AHR {p.t.buyT1} / {p.t.buyT2} / {p.t.buyT3} · MVRV {p.t.sellT1} / {p.t.sellT2} / {p.t.sellT3} · {d.ritual.floor} {Math.round(p.t.floor * 100)} · {d.ritual.raid}{' '}
            {Math.round(p.t.raid * 100)}
          </div>
          <button className="btn py-1 text-xs" onClick={p.onRitual}>
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold" /> {d.ritual.open}
          </button>
        </div>
      </div>
    </GrimoireCard>
  );
}
