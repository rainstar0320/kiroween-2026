import { fmtPct, fmtUsd, type Dict } from '../i18n';
import { useAnimatedNumber } from '../hooks';

interface Props {
  d: Dict;
  avgCost: number;
  price: number;
  value: number;
  pnl: number;
  invested: number;
  reserve: number;
}

/** Cost-vs-Market bar + Vault Allocation donut. */
export default function VaultViz({ d, avgCost, price, value, pnl, invested, reserve }: Props) {
  const v = d.vault;
  const dp = 0;
  const max = Math.max(avgCost, price, 1) * 1.18;
  const cx = (avgCost / max) * 100;
  const px = (price / max) * 100;
  const up = price >= avgCost;
  const pnlPct = invested > 0 ? pnl / invested : 0;

  const aValue = useAnimatedNumber(value);
  const aReserve = useAnimatedNumber(reserve);
  const total = Math.max(aValue + aReserve, 1e-9);
  const share = aValue / total;
  const R = 38;
  const C = 2 * Math.PI * R;

  return (
    <div className="grid md:grid-cols-[1fr_auto] gap-3">
      {/* Cost vs Market */}
      <div className="stat">
        <div className="flex justify-between items-baseline">
          <span className="stat-label">{v.costVsMarket}</span>
          <span className={`num text-sm font-semibold ${up ? 'text-emerald-400' : 'text-blood'}`}>
            {(pnl >= 0 ? '+' : '') + fmtUsd(pnl)} · {fmtPct(pnlPct)}
          </span>
        </div>
        <div className="relative h-12 mt-2">
          <div className="absolute top-5 inset-x-0 h-2 rounded-full bg-black/50 border border-gold/20" />
          <div
            className="absolute top-5 h-2 rounded-full transition-all duration-500"
            style={{
              left: `${Math.min(cx, px)}%`,
              width: `${Math.abs(px - cx)}%`,
              background: up ? 'linear-gradient(90deg,#065f46,#34d399)' : 'linear-gradient(90deg,#e11d48,#7f1d1d)',
              boxShadow: up ? '0 0 10px #34d39988' : '0 0 10px #e11d4888',
            }}
          />
          <div className="absolute -translate-x-1/2 transition-all duration-500" style={{ left: `${cx}%`, top: 0 }}>
            <div className="text-[10px] num text-gold whitespace-nowrap text-center leading-none mb-0.5">
              {v.avgCost} {fmtUsd(avgCost, dp)}
            </div>
            <div className="mx-auto h-5 w-1 rounded bg-gold shadow-[0_0_8px_#C9A24B]" />
          </div>
          <div className="absolute -translate-x-1/2 transition-all duration-500" style={{ left: `${px}%`, top: 18 }}>
            <div className="mx-auto h-5 w-1 rounded bg-[var(--regime)] shadow-[0_0_10px_var(--regime)]" />
            <div className="text-[10px] num whitespace-nowrap text-center leading-none mt-0.5" style={{ color: 'var(--regime)' }}>
              {v.market} {fmtUsd(price, dp)}
            </div>
          </div>
        </div>
      </div>

      {/* Allocation donut */}
      <div className="stat flex items-center gap-3 md:min-w-[260px]">
        <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 -rotate-90" role="img" aria-label={v.allocation}>
          <circle cx="50" cy="50" r={R} fill="none" stroke="#1a1622" strokeWidth="12" />
          <circle cx="50" cy="50" r={R} fill="none" stroke="#8B5CF6" strokeWidth="12" strokeOpacity="0.85" />
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="url(#vaultGold)"
            strokeWidth="12"
            strokeDasharray={`${C * share} ${C}`}
            style={{ filter: 'drop-shadow(0 0 4px #C9A24B)' }}
          />
          <defs>
            <linearGradient id="vaultGold" x1="0" x2="1">
              <stop offset="0%" stopColor="#F6E3A8" />
              <stop offset="100%" stopColor="#8A6A24" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="27" fill="none" stroke="#C9A24B" strokeOpacity="0.35" />
          <text x="50" y="54" textAnchor="middle" fontSize="13" fill="#F3F0E6" className="num" transform="rotate(90 50 50)">
            {Math.round(share * 100)}%
          </text>
        </svg>
        <div className="text-xs space-y-1 min-w-0">
          <div className="stat-label">{v.allocation}</div>
          <div className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-gold inline-block" />
            <span className="text-ash">{v.holdings}</span>
            <span className="num text-bone ml-auto pl-2">{fmtUsd(aValue)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-spectral inline-block" />
            <span className="text-ash">{v.reserve}</span>
            <span className="num text-bone ml-auto pl-2">{fmtUsd(aReserve)}</span>
          </div>
          <div className="flex items-center gap-1.5 border-t border-gold/15 pt-1">
            <span className="text-ash">{v.total}</span>
            <span className="num text-gold ml-auto pl-2">{fmtUsd(aValue + aReserve)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
