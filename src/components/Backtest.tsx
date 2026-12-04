import { memo, useMemo, useRef, useState, type MouseEvent } from 'react';
import { REGIME_COLOR, type Thresholds } from '../engine/strategy';
import { BT_WINDOWS, runBacktest, type BtPoint, type BtWindow } from '../engine/backtest';
import { useAnimatedNumber } from '../hooks';
import { fmtPct, fmtUsd, type Dict } from '../i18n';
import GrimoireCard from './GrimoireCard';

interface Props {
  d: Dict;
  budget: number;
  t: Thresholds;
  win: BtWindow;
  setWin: (w: BtWindow) => void;
  onPick: (p: BtPoint) => void;
  replaying: boolean;
  onReplay: () => void;
  cursorDay: string | null;
}

const W = 760;
const H = 280;
const P = { l: 56, r: 14, t: 14, b: 38 };

/** Merge consecutive weeks with the same regime into one strip segment (~363 rects → ~35). */
function regimeRuns(s: BtPoint[]) {
  const runs: { start: number; end: number; regime: BtPoint['regime'] }[] = [];
  s.forEach((p, i) => {
    const last = runs[runs.length - 1];
    if (last && last.regime === p.regime) last.end = i;
    else runs.push({ start: i, end: i, regime: p.regime });
  });
  return runs;
}

function Backtest({ d, budget, t, win: bw, setWin, onPick, replaying, onReplay, cursorDay }: Props) {
  const res = useMemo(() => runBacktest(Math.max(budget, 1), t, bw), [budget, t, bw]);
  const aFixed = useAnimatedNumber(res.fixed.finalValue);
  const aQuant = useAnimatedNumber(res.quant.finalValue);
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const s = res.series;

  const maxV = Math.max(...s.map((p) => Math.max(p.fixed, p.quant, p.invested))) * 1.05;
  const x = (i: number) => P.l + (i / (s.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (v / maxV) * (H - P.t - P.b);
  // Heavy geometry is built once per result, not on every hover re-render.
  const geo = useMemo(() => {
    const path = (k: 'fixed' | 'quant' | 'invested') => s.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join('');
    const q = path('quant');
    return { fixed: path('fixed'), invested: path('invested'), quant: q, area: `${q} L${x(s.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`, runs: regimeRuns(s) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res]);
  const path = (k: 'fixed' | 'invested') => geo[k];
  const quantD = geo.quant;
  const quantArea = geo.area;
  const runs = geo.runs;

  const ticks = 4;
  const years = s.reduce<{ i: number; y: number }[]>((acc, p, i) => {
    const yr = new Date(p.t).getUTCFullYear();
    if (!acc.length || acc[acc.length - 1].y !== yr) acc.push({ i, y: yr });
    return acc;
  }, []);

  function onMove(e: MouseEvent<SVGSVGElement>) {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (s.length - 1));
    setHover(Math.max(0, Math.min(s.length - 1, i)));
  }

  const cursorI = cursorDay ? s.findIndex((p) => p.day >= cursorDay) : -1;
  const h = hover !== null ? s[hover] : null;
  const tipX = hover !== null ? Math.min(x(hover) + 10, W - 190) : 0;
  const win = res.outperformance >= 0;

  const metrics: [string, string, string][] = [
    [d.backtest.finalValue, fmtUsd(aFixed), fmtUsd(aQuant)],
    [d.backtest.avgCost, fmtUsd(res.fixed.avgCost, 0), fmtUsd(res.quant.avgCost, 0)],
    [d.backtest.reserve, fmtUsd(res.fixed.reserve), fmtUsd(res.quant.reserve)],
    [d.backtest.mdd, fmtPct(res.fixed.maxDrawdown), fmtPct(res.quant.maxDrawdown)],
  ];

  return (
    <GrimoireCard
      num={d.sections.chronicles.num}
      title={d.sections.chronicles.title}
      right={
        <div className="flex flex-wrap gap-1.5">
          <span className="badge">{d.sources.coinmetrics}</span>
          <span className="badge">{d.sources['9992100']}</span>
          <span className="badge">{d.sources['alternative.me']}</span>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="inline-flex flex-wrap rounded border border-gold/30 bg-black/40 p-0.5">
          {BT_WINDOWS.map((w) => (
            <button key={w} onClick={() => setWin(w)} data-sfx="harp" className={`px-2.5 py-1 rounded text-xs font-semibold transition duration-300 ${bw === w ? 'bg-bone/12 text-bone shadow-[0_0_12px_-4px_var(--regime)]' : 'text-ash hover:text-bone'}`}>
              {d.windows[w]}
            </button>
          ))}
        </div>
        <button className={`btn ml-auto font-display tracking-wider ${replaying ? 'border-blood/70 text-blood' : 'border-gold/60'}`} onClick={onReplay} data-sfx="harp" data-seq-toggle>
          {replaying ? d.replay.stop : d.replay.start}
        </button>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
        <div>
          <p className="text-[11px] text-gold/90 num">{d.backtest.range(res.from, res.to)}</p>
          <p className="text-[11px] text-ash mt-0.5">{d.backtest.raidRule(Math.round(t.raid * 100))}</p>
          <p className="text-[11px] text-spectral mt-0.5">{d.replay.hint}</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <i className="h-0.5 w-5 bg-ash inline-block" /> {d.backtest.fixed}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-0.5 w-5 bg-blood inline-block shadow-[0_0_6px_#E11D48]" /> {d.backtest.quant}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_260px] gap-5">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto"
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
          onClick={() => hover !== null && onPick(s[hover])}
          style={{ cursor: 'crosshair' }}
          role="img"
          aria-label={d.sections.chronicles.title}
        >
          <defs>
            <linearGradient id="qArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </linearGradient>
          </defs>

          {Array.from({ length: ticks + 1 }).map((_, i) => {
            const v = (maxV / ticks) * i;
            return (
              <g key={i}>
                <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="#F3F0E6" strokeOpacity="0.06" />
                <text x={P.l - 6} y={y(v) + 3} textAnchor="end" fontSize="10" fill="#9A95A8" className="num">
                  {v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toFixed(0)}
                </text>
              </g>
            );
          })}
          {years.map(({ i, y: yr }) => (
            <text key={yr} x={x(i)} y={H - P.b + 26} fontSize="10" fill="#9A95A8" className="num">
              {yr}
            </text>
          ))}

          {/* regime strip */}
          {runs.map((r) => {
            const step = (W - P.l - P.r) / s.length;
            return <rect key={r.start} x={x(r.start)} y={H - P.b + 4} width={(r.end - r.start + 1) * step + 0.6} height="7" fill={REGIME_COLOR[r.regime]} opacity="0.75" />;
          })}

          {cursorI >= 0 && (
            <g>
              <line x1={x(cursorI)} x2={x(cursorI)} y1={P.t} y2={H - P.b} stroke="var(--regime)" strokeOpacity="0.25" strokeWidth="8" />
              <line x1={x(cursorI)} x2={x(cursorI)} y1={P.t} y2={H - P.b} stroke="var(--regime)" strokeWidth="2" />
              <circle cx={x(cursorI)} cy={y(s[cursorI].quant)} r="6" fill="var(--regime)" stroke="#F3F0E6" strokeWidth="1.5" />
            </g>
          )}
          <path d={path('invested')} fill="none" stroke="#F59E0B" strokeOpacity="0.5" strokeDasharray="4 4" strokeWidth="1.2" />
          <path d={quantArea} fill="url(#qArea)" />
          <path d={path('fixed')} fill="none" stroke="#9A95A8" strokeWidth="1.8" />
          {/* zero-filter glow: wide faint stroke + mid stroke + crisp line */}
          <path d={quantD} fill="none" stroke="#E11D48" strokeOpacity="0.16" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
          <path d={quantD} fill="none" stroke="#FB7185" strokeOpacity="0.35" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
          <path d={quantD} fill="none" stroke="#E11D48" strokeWidth="2.2" strokeLinejoin="round" />

          {h && hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="#F3F0E6" strokeOpacity="0.3" />
              <circle cx={x(hover)} cy={y(h.fixed)} r="4" fill="#9A95A8" />
              <circle cx={x(hover)} cy={y(h.quant)} r="4.5" fill="#E11D48" stroke="#F3F0E6" />
              <g transform={`translate(${tipX},${P.t + 4})`}>
                <rect width="180" height="108" rx="4" fill="#09090D" fillOpacity="0.94" stroke={REGIME_COLOR[h.regime]} strokeOpacity="0.7" />
                <text x="10" y="18" fontSize="11" fill="#F3F0E6" className="num">
                  {new Date(h.t).toISOString().slice(0, 10)}
                </text>
                <text x="170" y="18" fontSize="10" fill={REGIME_COLOR[h.regime]} textAnchor="end">
                  {d.regimes[h.regime].name}
                </text>
                <text x="10" y="36" fontSize="10.5" fill="#9A95A8" className="num">
                  {d.backtest.price} {fmtUsd(h.price)}
                </text>
                <text x="10" y="52" fontSize="10.5" fill="#F59E0B" className="num">
                  {d.backtest.invested} {fmtUsd(h.invested)}
                </text>
                <text x="10" y="68" fontSize="10.5" fill="#C9C4D4" className="num">
                  {d.backtest.fixed}: {fmtUsd(h.fixed)}
                </text>
                <text x="10" y="84" fontSize="10.5" fill="#FB7185" className="num">
                  {d.backtest.quant}: {fmtUsd(h.quant)}
                </text>
                <text x="10" y="100" fontSize="10" fill="#E9D9A6" className="num">
                  AHR {h.ahr.toFixed(3)} · MVRV {h.mvrv.toFixed(3)}
                </text>
              </g>
            </g>
          )}
        </svg>

        <div className="space-y-3">
          <div
            className={`rounded border p-3 text-center ${win ? 'border-blood/60 bg-blood/10' : 'border-gold/20 bg-black/25'}`}
            style={win ? { boxShadow: '0 0 28px -10px #E11D48' } : undefined}
          >
            <div className="stat-label">{d.backtest.outperf}</div>
            <div className={`num text-3xl font-semibold ${win ? 'text-blood' : 'text-ash'}`}>{fmtPct(res.outperformance)}</div>
            <div className="num text-[11px] text-ash mt-1">
              {d.backtest.invested} {fmtUsd(res.invested)} · {res.weeks} {d.backtest.weeks}
            </div>
            <div className="num text-[11px] text-ash">
              {res.sells} {d.backtest.sells} · {res.raids} {d.backtest.raids}
            </div>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-ash">
                <th className="text-left font-normal pb-1" />
                <th className="text-right font-normal pb-1">{d.backtest.fixed}</th>
                <th className="text-right font-normal pb-1 text-blood">{d.backtest.quant}</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map(([k, a, b]) => (
                <tr key={k} className="border-t border-bone/5">
                  <td className="py-1.5 text-ash">{k}</td>
                  <td className="py-1.5 text-right num">{a}</td>
                  <td className="py-1.5 text-right num text-bone">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </GrimoireCard>
  );
}

export default memo(Backtest);
