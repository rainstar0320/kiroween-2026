import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { PRESETS, ritualIssues, type Thresholds } from '../engine/strategy';
import type { Dict } from '../i18n';
import GrimoireCard from './GrimoireCard';

interface Props {
  d: Dict;
  t: Thresholds;
  onChange: (t: Thresholds) => void;
  onClose: () => void;
}

function Num({ label, value, step, min, max, onChange, pct }: { label: string; value: number; step: number; min: number; max: number; pct?: boolean; onChange: (n: number) => void }) {
  const shown = pct ? Math.round(value * 1000) / 10 : value;
  return (
    <label className="block">
      <div className="text-[11px] text-ash mb-1 font-display tracking-wider">{label}</div>
      <input
        className="field"
        type="number"
        step={step}
        min={min}
        max={max}
        value={shown}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(pct ? n / 100 : n);
        }}
      />
      <input
        type="range"
        className="mt-1.5"
        min={min}
        max={max}
        step={step}
        value={shown}
        onChange={(e) => onChange(pct ? Number(e.target.value) / 100 : Number(e.target.value))}
      />
    </label>
  );
}

/** Power-user drawer: edit every ritual line; decree, radar and backtest recalc live. */
export default function RitualDrawer({ d, t, onChange, onClose }: Props) {
  const r = d.ritual;
  const issues = ritualIssues(t);
  const set = (k: keyof Thresholds) => (n: number) => onChange({ ...t, [k]: n });

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <aside className="drawer h-full w-full max-w-sm overflow-y-auto overflow-x-hidden p-3" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={r.title}>
        <GrimoireCard num="☿" title={r.title} right={<button className="text-ash hover:text-bone" onClick={onClose} aria-label={d.a11y.close}><X className="h-4 w-4" /></button>} className="min-h-full" compact>
          <p className="text-xs text-ash mb-4">{r.hint}</p>
          <h3 className="font-display text-xs tracking-[0.2em] text-gold mb-2">{r.buy}</h3>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <Num label="T1" value={t.buyT1} step={0.01} min={0.05} max={3} onChange={set('buyT1')} />
            <Num label="T2" value={t.buyT2} step={0.01} min={0.05} max={3} onChange={set('buyT2')} />
            <Num label="T3" value={t.buyT3} step={0.01} min={0.05} max={3} onChange={set('buyT3')} />
          </div>
          <h3 className="font-display text-xs tracking-[0.2em] text-gold mb-2">{r.sell}</h3>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <Num label="T1" value={t.sellT1} step={0.01} min={0.5} max={5} onChange={set('sellT1')} />
            <Num label="T2" value={t.sellT2} step={0.01} min={0.5} max={5} onChange={set('sellT2')} />
            <Num label="T3" value={t.sellT3} step={0.01} min={0.5} max={5} onChange={set('sellT3')} />
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Num label={r.floor} value={t.floor} step={1} min={0} max={90} pct onChange={set('floor')} />
            <Num label={r.raid} value={t.raid} step={1} min={0} max={100} pct onChange={set('raid')} />
          </div>
          {issues.length > 0 && (
            <div className="space-y-1 mb-4">
              {issues.map((i) => (
                <div key={i} className="text-xs text-amber flex gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {r.issues[i]}
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button className="btn flex-1 justify-center" onClick={() => onChange({ ...PRESETS.balanced })} data-sfx="harp">
              <RotateCcw className="h-3.5 w-3.5" /> {r.reset}
            </button>
            <button className="btn btn-blood flex-1 justify-center" onClick={onClose}>
              {r.close}
            </button>
          </div>
        </GrimoireCard>
      </aside>
    </div>
  );
}
