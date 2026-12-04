// Historical cycle backtester on REAL weekly BTC data: Blind Fixed DCA vs Blood Moon Quant DCA.
import { HISTORY } from './history';
import {
  BUY_MULT,
  FEE_RATE,
  SELL_PCT,
  regimeOf,
  sellTier,
  sellableQty,
  snapLot,
  type Regime,
  type Thresholds,
} from './strategy';

export interface BtPoint {
  t: number;
  day: string;
  fgi: number | null;
  price: number;
  ahr: number;
  mvrv: number;
  fixed: number;
  quant: number;
  invested: number;
  regime: Regime;
}

export interface BtMetrics {
  finalValue: number;
  avgCost: number;
  reserve: number;
  holdings: number;
  spent: number;
  maxDrawdown: number; // fraction, ≤ 0
}

export interface BtResult {
  series: BtPoint[];
  fixed: BtMetrics;
  quant: BtMetrics;
  invested: number;
  outperformance: number;
  weeks: number;
  sells: number;
  raids: number;
  from: string;
  to: string;
}

function maxDrawdown(values: number[]): number {
  let peak = 0;
  let mdd = 0;
  for (const v of values) {
    peak = Math.max(peak, v);
    if (peak > 0) mdd = Math.min(mdd, v / peak - 1);
  }
  return mdd;
}

export type BtWindow = 'full' | 'peak2021' | 'bear2022' | 'last2y';
export const BT_WINDOWS: BtWindow[] = ['full', 'peak2021', 'bear2022', 'last2y'];

/** First day of each real-data entry window. */
export function windowStart(w: BtWindow): number {
  const all = HISTORY;
  switch (w) {
    case 'peak2021':
      return Date.parse('2021-11-10T00:00:00Z'); // near the Nov 2021 ATH
    case 'bear2022':
      return Date.parse('2022-11-16T00:00:00Z'); // post-FTX bottom
    case 'last2y':
      return all[all.length - 1].t - 730 * 86400000;
    default:
      return all[0].t;
  }
}

export function runBacktest(weeklyBudget: number, t: Thresholds, w: BtWindow = 'full'): BtResult {
  const start = windowStart(w);
  const data = HISTORY.filter((p) => p.t >= start - 3 * 86400000);
  let invested = 0;

  let fQty = 0;
  let fSpent = 0;
  let fCash = 0;

  let qQty = 0;
  let qPeak = 0;
  let qSpent = 0;
  let qBoughtQty = 0;
  let qReserve = 0;
  let sells = 0;
  let raids = 0;

  const series: BtPoint[] = [];

  for (const w of data) {
    invested += weeklyBudget;

    // Blind fixed DCA: same budget, every week.
    fCash += weeklyBudget;
    const fq = snapLot((fCash * (1 - FEE_RATE)) / w.price);
    const fCost = fq * w.price * (1 + FEE_RATE);
    fQty += fq;
    fSpent += fCost;
    fCash -= fCost;

    // Blood Moon quant DCA.
    const regime = regimeOf(w.ahr, w.mvrv, t);
    qReserve += weeklyBudget;
    let target = weeklyBudget * BUY_MULT[regime];
    if (regime === 'BLOOD_MOON') {
      target += qReserve * t.raid;
      raids++;
    }
    target = Math.min(qReserve, target);
    if (target > 0) {
      const q = snapLot((target * (1 - FEE_RATE)) / w.price);
      const cost = q * w.price * (1 + FEE_RATE);
      qQty += q;
      qBoughtQty += q;
      qSpent += cost;
      qReserve -= cost;
    }
    qPeak = Math.max(qPeak, qQty);
    const tier = sellTier(w.mvrv, t);
    if (tier > 0) {
      const sq = snapLot(Math.min(qQty * SELL_PCT[tier], sellableQty(qQty, qPeak, t.floor)));
      if (sq > 0) {
        qQty -= sq;
        qReserve += sq * w.price * (1 - FEE_RATE);
        sells++;
      }
    }

    series.push({
      t: w.t,
      day: w.day,
      fgi: w.fgi,
      price: w.price,
      ahr: w.ahr,
      mvrv: w.mvrv,
      fixed: fQty * w.price + fCash,
      quant: qQty * w.price + qReserve,
      invested,
      regime,
    });
  }

  const last = data[data.length - 1];
  const fixed: BtMetrics = {
    finalValue: fQty * last.price + fCash,
    avgCost: fQty > 0 ? fSpent / fQty : 0,
    reserve: fCash,
    holdings: fQty,
    spent: fSpent,
    maxDrawdown: maxDrawdown(series.map((p) => p.fixed)),
  };
  const quant: BtMetrics = {
    finalValue: qQty * last.price + qReserve,
    avgCost: qBoughtQty > 0 ? qSpent / qBoughtQty : 0,
    reserve: qReserve,
    holdings: qQty,
    spent: qSpent,
    maxDrawdown: maxDrawdown(series.map((p) => p.quant)),
  };
  return {
    series,
    fixed,
    quant,
    invested,
    outperformance: fixed.finalValue > 0 ? quant.finalValue / fixed.finalValue - 1 : 0,
    weeks: data.length,
    sells,
    raids,
    from: data[0].day,
    to: last.day,
  };
}
