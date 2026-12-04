// REAL weekly Bitcoin history (CoinMetrics PriceUSD + CapMVRVCur, AHR999 anchored to 9992100.xyz).
// Regenerate with: node scripts/fetch-real-data.mjs
import raw from './realHistory.json';

export interface WeekPoint {
  t: number; // epoch ms (UTC day)
  day: string;
  price: number;
  ahr: number;
  mvrv: number;
  fgi: number | null;
}

export interface Anchor {
  mvrvDay: string;
  price: number;
  mvrv: number;
  realizedPrice: number;
  ma200Geo: number;
  ahrDay: string;
  ahrRef: number;
  ahrRefPrice: number;
  fitToday: number;
  fitExponent: number;
  genesis: string;
}

type Row = [string, number, number, number, number | null];

interface Raw {
  generatedAt: string;
  fgi: { value: number; day: string } | null;
  anchor: Anchor;
  weekly: Row[];
}

const R = raw as unknown as Raw;

export const HISTORY: WeekPoint[] = R.weekly.map(([day, price, ahr, mvrv, fgi]) => ({
  t: Date.parse(day + 'T00:00:00Z'),
  day,
  price,
  ahr,
  mvrv,
  fgi,
}));

export const ANCHOR: Anchor = R.anchor;
export const HISTORY_FGI = R.fgi;
export const GENERATED_AT = R.generatedAt;
