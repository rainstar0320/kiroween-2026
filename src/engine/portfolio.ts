// Portfolio Crypt (BTC only): trades, derived holdings/peak/avg cost, CSV, demo data, storage.
import { ASSET, FEE_RATE } from './strategy';

export type Side = 'BUY' | 'SELL';

export interface Trade {
  id: string;
  date: string; // YYYY-MM-DD
  asset: typeof ASSET; // kept in the record and CSV for clarity: always 'BTC'
  side: Side;
  qty: number;
  price: number;
  fee: number; // quote currency (USDT)
}

export interface Position {
  holdings: number;
  peak: number;
  avgCost: number;
  invested: number; // net cost basis of current holdings
  realized: number;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** Keep only well-formed BTC trades; rows for any other asset in older saves are dropped. */
export function sanitizeTrades(list: unknown): Trade[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (t): t is Trade =>
      !!t &&
      typeof t === 'object' &&
      (t as Trade).asset === ASSET &&
      ((t as Trade).side === 'BUY' || (t as Trade).side === 'SELL') &&
      typeof (t as Trade).date === 'string' &&
      (t as Trade).qty > 0 &&
      (t as Trade).price > 0,
  ).map((t) => ({ ...t, id: typeof t.id === 'string' ? t.id : uid(), fee: Number.isFinite(t.fee) ? t.fee : t.qty * t.price * FEE_RATE }));
}

export function position(trades: Trade[]): Position {
  const list = [...trades].sort((a, b) => a.date.localeCompare(b.date));
  let qty = 0;
  let cost = 0;
  let peak = 0;
  let realized = 0;
  for (const t of list) {
    if (t.side === 'BUY') {
      qty += t.qty;
      cost += t.qty * t.price + t.fee;
    } else {
      const q = Math.min(t.qty, qty);
      const avg = qty > 0 ? cost / qty : 0;
      realized += q * t.price - t.fee - q * avg;
      cost -= avg * q;
      qty -= q;
    }
    peak = Math.max(peak, qty);
  }
  return { holdings: qty, peak, avgCost: qty > 0 ? cost / qty : 0, invested: cost, realized };
}

function mk(date: string, side: Side, qty: number, price: number): Trade {
  return { id: uid(), date, asset: ASSET, side, qty, price, fee: +(qty * price * FEE_RATE).toFixed(2) };
}

export function demoTrades(): Trade[] {
  return [
    mk('2022-06-20', 'BUY', 0.0438, 20000),
    mk('2022-11-14', 'BUY', 0.0547, 16000),
    mk('2023-03-13', 'BUY', 0.0208, 24000),
    mk('2023-10-23', 'BUY', 0.0152, 33000),
    mk('2024-03-11', 'SELL', 0.0067, 71000),
    mk('2024-08-05', 'BUY', 0.0092, 54000),
    mk('2025-04-07', 'BUY', 0.0065, 76000),
    mk('2026-02-02', 'BUY', 0.0112, 78000),
  ];
}

export const DEMO_RESERVE = 2400;

const KEY = 'bmdca.v1';

export interface Saved {
  trades: Trade[];
  reserve: number;
  budget: number;
  preset: string;
}

export function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<Saved>;
    return {
      trades: sanitizeTrades(s.trades),
      reserve: Number.isFinite(s.reserve) ? Number(s.reserve) : DEMO_RESERVE,
      budget: Number.isFinite(s.budget) ? Number(s.budget) : 100,
      preset: typeof s.preset === 'string' ? s.preset : 'balanced',
    };
  } catch {
    return null;
  }
}

export function save(s: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked */
  }
}

const HEADER = 'date,asset,side,qty,price,fee';

export function toCsv(trades: Trade[]): string {
  const rows = [...trades]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [t.date, t.asset, t.side, t.qty, t.price, t.fee].join(','));
  return [HEADER, ...rows].join('\n');
}

/** Parse CSV rows; non-BTC rows are skipped. */
export function fromCsv(text: string): Trade[] {
  const out: Trade[] = [];
  for (const line of text.split(/\r?\n/)) {
    const c = line.split(',').map((s) => s.trim());
    if (c.length < 5 || c[0] === 'date') continue;
    const [date, asset, side, qty, price, fee] = c;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (asset !== ASSET) continue;
    if (side !== 'BUY' && side !== 'SELL') continue;
    const q = Number(qty);
    const p = Number(price);
    if (!(q > 0) || !(p > 0)) continue;
    const f = Number(fee);
    out.push({ id: uid(), date, asset: ASSET, side, qty: q, price: p, fee: Number.isFinite(f) ? f : q * p * FEE_RATE });
  }
  return out;
}
