import { ArrowDown, ArrowUp, Radar as RadarIcon } from 'lucide-react';
import { triggerPrices, type Thresholds, type TriggerCode } from '../engine/strategy';
import { fmtPct, fmtUsd, type Dict } from '../i18n';

const COLOR: Record<TriggerCode, string> = {
  buyT1: '#E11D48',
  buyT2: '#8B5CF6',
  buyT3: '#F59E0B',
  sellT1: '#FDBA74',
  sellT2: '#F97316',
  sellT3: '#C2410C',
};

const short = (n: number) => (n >= 10000 ? `$${(n / 1000).toFixed(1)}k` : fmtUsd(n, n < 100 ? 2 : 0));

/** Price ladder (dots + live pin) and a 6-pill grid with the exact crossing price of each line. */
export default function Radar({ d, price, ahr, mvrv, t }: { d: Dict; price: number; ahr: number; mvrv: number; t: Thresholds }) {
  const list = triggerPrices(price, ahr, mvrv, t);
  const sorted = [...list].sort((a, b) => a.price - b.price);
  const up = sorted.find((x) => x.price > price);
  const down = [...sorted].reverse().find((x) => x.price < price);
  const lo = Math.log(Math.min(price, sorted[0].price) * 0.85);
  const hi = Math.log(Math.max(price, sorted[sorted.length - 1].price) * 1.12);
  const pos = (p: number) => ((Math.log(p) - lo) / (hi - lo)) * 100;
  const L = d.radar.lines;

  return (
    <div className="mt-4 rounded border border-gold/20 bg-black/30 p-3">
      <div className="flex items-center gap-1.5 mb-3 font-display text-xs tracking-[0.2em] uppercase text-bone/90">
        <RadarIcon className="h-3.5 w-3.5 text-gold" /> {d.radar.title} · BTC
      </div>

      {/* track: dots only, no labels, so nothing can overlap */}
      <div className="relative h-6 mx-2">
        <div className="absolute top-2.5 inset-x-0 h-1.5 rounded-full bg-gradient-to-r from-blood/70 via-spectral/50 to-orange-500/70 shadow-[0_0_12px_-2px_var(--regime)]" />
        {list.map((x) => (
          <div
            key={x.code}
            className="absolute top-[7px] h-3 w-3 -translate-x-1/2 rounded-full border border-obsidian transition-all duration-500"
            style={{ left: `${pos(x.price)}%`, background: COLOR[x.code], boxShadow: `0 0 8px ${COLOR[x.code]}` }}
            title={`${L[x.code].short} ${short(x.price)}`}
          />
        ))}
        <div className="absolute top-0 -translate-x-1/2 transition-all duration-500" style={{ left: `${pos(price)}%` }} title={d.radar.now}>
          <div className="h-0 w-0 mx-auto border-x-[6px] border-x-transparent border-t-[8px] border-t-bone" />
          <div className="mx-auto h-4 w-0.5 bg-bone shadow-[0_0_10px_var(--regime)]" />
        </div>
      </div>

      {/* 6-pill grid, ordered like the ritual lines */}
      <div className="grid grid-cols-3 gap-1.5 mt-3">
        {list.map((x) => {
          const near = x === up || x === down;
          return (
            <div
              key={x.code}
              className={`rounded border px-2 py-1.5 text-center transition-all duration-500 ${near ? 'bg-[color-mix(in_srgb,var(--regime)_14%,transparent)] shadow-[0_0_14px_-6px_var(--regime)]' : 'bg-black/25'}`}
              style={{ borderColor: near ? COLOR[x.code] : 'rgba(201,162,75,0.18)' }}
            >
              <div className="text-[10px] leading-tight truncate" style={{ color: COLOR[x.code] }}>
                {L[x.code].short} · {x.threshold}
              </div>
              <div className="num text-sm text-bone leading-tight">{short(x.price)}</div>
              <div className={`num text-[10px] leading-tight ${x.pct >= 0 ? 'text-emerald-400' : 'text-blood'}`}>{fmtPct(x.pct)}</div>
            </div>
          );
        })}
      </div>

      <div className="grid sm:grid-cols-2 gap-2 mt-3 text-xs">
        <div className="flex items-start gap-1.5">
          <ArrowUp className="h-3.5 w-3.5 mt-0.5 text-emerald-400 shrink-0" />
          <span>
            <span className="text-ash">{d.radar.nextUp}: </span>
            {up ? (
              <>
                {L[up.code].up} <b className="num text-bone">&gt; {short(up.price)}</b> <span className="num text-emerald-400">({fmtPct(up.pct)})</span>
              </>
            ) : (
              <span className="text-ash">{d.radar.none}</span>
            )}
          </span>
        </div>
        <div className="flex items-start gap-1.5">
          <ArrowDown className="h-3.5 w-3.5 mt-0.5 text-blood shrink-0" />
          <span>
            <span className="text-ash">{d.radar.nextDown}: </span>
            {down ? (
              <>
                {L[down.code].down} <b className="num text-bone">&lt; {short(down.price)}</b> <span className="num text-blood">({fmtPct(down.pct)})</span>
              </>
            ) : (
              <span className="text-ash">{d.radar.none}</span>
            )}
          </span>
        </div>
      </div>
      <p className="text-[10px] text-ash mt-2">{d.radar.note}</p>
    </div>
  );
}
