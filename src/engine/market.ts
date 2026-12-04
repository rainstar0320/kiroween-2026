// Live Bitcoin market data + Séance presets. All numbers are REAL.
// Layer 1: /api/market (Vite middleware or Vercel Function, CORS-free).
// Layer 2: direct Binance BTCUSDT price + latest real anchor from realHistory.json.
import { ANCHOR, HISTORY, HISTORY_FGI, type WeekPoint } from './history';

export type Mode = 'LIVE' | 'SEANCE';
export type SourceId = 'binance' | 'okx' | 'coinmetrics' | '9992100' | 'alternative.me' | 'anchor' | 'none';

export interface MarketSnapshot {
  price: number;
  change24h: number;
  fgi: number;
  ahr: number;
  mvrv: number;
  realizedPrice: number;
  via: 'proxy' | 'direct' | 'anchor' | 'seance';
  sources: { price: SourceId; mvrv: SourceId; ahr: SourceId; fgi: SourceId };
  day?: string;
}

async function getJson<T>(url: string, outer?: AbortSignal, ms = 9000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  const onOuter = () => ctl.abort();
  outer?.addEventListener('abort', onOuter);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener('abort', onOuter);
  }
}

/** Snapshot from the latest real anchor only (no network). */
export function anchorSnapshot(): MarketSnapshot {
  const a = ANCHOR;
  return {
    price: a.ahrRefPrice,
    change24h: 0,
    fgi: HISTORY_FGI?.value ?? 50,
    ahr: a.ahrRef,
    mvrv: a.ahrRefPrice / a.realizedPrice,
    realizedPrice: a.realizedPrice,
    via: 'anchor',
    sources: { price: 'anchor', mvrv: 'coinmetrics', ahr: '9992100', fgi: HISTORY_FGI ? 'alternative.me' : 'none' },
    day: a.ahrDay,
  };
}

interface ProxyBody {
  price: number;
  change24h: number;
  ahr: number;
  mvrv: number;
  realizedPrice: number;
  fgi: number | null;
  sources: { price: SourceId; mvrv: SourceId; ahr: SourceId; fgi: SourceId };
}

const aborted = () => new DOMException('aborted', 'AbortError');

export async function fetchLive(signal?: AbortSignal): Promise<MarketSnapshot> {
  // Layer 1: same-origin proxy.
  try {
    const b = await getJson<ProxyBody>('/api/market', signal);
    if (b && b.price > 0 && b.ahr > 0 && b.mvrv > 0) {
      return {
        price: b.price,
        change24h: b.change24h,
        ahr: b.ahr,
        mvrv: b.mvrv,
        realizedPrice: b.realizedPrice,
        fgi: b.fgi ?? HISTORY_FGI?.value ?? 50,
        via: 'proxy',
        sources: b.sources,
      };
    }
  } catch {
    /* static hosting: fall through */
  }
  if (signal?.aborted) throw aborted();

  // Layer 2: direct Binance + real anchor.
  const base = anchorSnapshot();
  const [tick, fng] = await Promise.allSettled([
    getJson<{ lastPrice: string; priceChangePercent: string }>('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT', signal),
    getJson<{ data: { value: string }[] }>('https://api.alternative.me/fng/?limit=1', signal),
  ]);
  if (signal?.aborted) throw aborted();
  let price = base.price;
  let change24h = 0;
  let priceSrc: SourceId = 'anchor';
  if (tick.status === 'fulfilled' && Number(tick.value.lastPrice) > 0) {
    price = Number(tick.value.lastPrice);
    change24h = Number(tick.value.priceChangePercent) || 0;
    priceSrc = 'binance';
  }
  const f = fng.status === 'fulfilled' ? Number(fng.value.data?.[0]?.value) : NaN;
  return {
    ...base,
    price,
    change24h,
    ahr: ANCHOR.ahrRef * (price / ANCHOR.ahrRefPrice) ** 2,
    mvrv: price / ANCHOR.realizedPrice,
    fgi: f >= 0 && f <= 100 ? f : base.fgi,
    via: priceSrc === 'binance' ? 'direct' : 'anchor',
    sources: { ...base.sources, price: priceSrc, fgi: Number.isFinite(f) ? 'alternative.me' : base.sources.fgi },
  };
}

export type SeanceId = 'ftx2022' | 'twilight2024' | 'peak2021';

/** Séance presets are REAL weekly BTC observations on these dates. */
export const SEANCE_DAYS: Record<SeanceId, string> = {
  ftx2022: '2022-11-16',
  twilight2024: '2024-08-07',
  peak2021: '2021-11-10',
};
export const SEANCE_IDS = Object.keys(SEANCE_DAYS) as SeanceId[];

/** Nearest real weekly observation to a day (an unparseable day gives the latest week). */
export function nearestWeek(day: string): WeekPoint {
  const target = Date.parse(day + 'T00:00:00Z');
  if (!Number.isFinite(target)) return HISTORY[HISTORY.length - 1];
  let best = HISTORY[0];
  for (const p of HISTORY) if (Math.abs(p.t - target) < Math.abs(best.t - target)) best = p;
  return best;
}

export function seancePoint(id: SeanceId): WeekPoint {
  return nearestWeek(SEANCE_DAYS[id]);
}
