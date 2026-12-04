// Blood Moon DCA — quantitative strategy engine.
// Pure functions. Returns structured codes + numbers; all text lives in i18n.ts.

/** Blood Moon DCA is a Bitcoin-only terminal: AHR999 is a BTC indicator. */
export const ASSET = 'BTC';
export type Regime = 'BLOOD_MOON' | 'TWILIGHT' | 'WANING' | 'SILENT' | 'FOMO_CURSE';
export type PresetId = 'balanced' | 'conservative' | 'hunter' | 'custom';

/** A full "ritual": buy/sell thresholds plus floor and raid ratios. */
export interface Thresholds {
  buyT1: number;
  buyT2: number;
  buyT3: number;
  sellT1: number;
  sellT2: number;
  sellT3: number;
  floor: number; // Sacred Vault Floor, fraction of peak holdings
  raid: number; // Blood Moon raid, fraction of reserve deployed on top of 1.75x
}

export const FLOOR_RATIO = 0.3;
export const RAID_RATIO = 0.15;

export const PRESETS: Record<Exclude<PresetId, 'custom'>, Thresholds> = {
  balanced: { buyT1: 0.45, buyT2: 0.9, buyT3: 1.2, sellT1: 2.0, sellT2: 2.3, sellT3: 2.6, floor: FLOOR_RATIO, raid: RAID_RATIO },
  conservative: { buyT1: 0.4, buyT2: 0.85, buyT3: 1.15, sellT1: 1.9, sellT2: 2.2, sellT3: 2.5, floor: FLOOR_RATIO, raid: RAID_RATIO },
  hunter: { buyT1: 0.5, buyT2: 0.95, buyT3: 1.25, sellT1: 2.2, sellT2: 2.6, sellT3: 3.0, floor: FLOOR_RATIO, raid: RAID_RATIO },
};
export const PRESET_IDS = Object.keys(PRESETS) as Exclude<PresetId, 'custom'>[];

/** Basic sanity: thresholds ascending and ratios in range. */
export function ritualIssues(t: Thresholds): ('buyOrder' | 'sellOrder' | 'ratio')[] {
  const out: ('buyOrder' | 'sellOrder' | 'ratio')[] = [];
  if (!(t.buyT1 < t.buyT2 && t.buyT2 <= t.buyT3)) out.push('buyOrder');
  if (!(t.sellT1 < t.sellT2 && t.sellT2 < t.sellT3)) out.push('sellOrder');
  if (!(t.floor >= 0 && t.floor < 1 && t.raid >= 0 && t.raid <= 1)) out.push('ratio');
  return out;
}

export const BUY_MULT: Record<Regime, number> = {
  BLOOD_MOON: 1.75,
  TWILIGHT: 1.0,
  WANING: 0.5,
  SILENT: 0,
  FOMO_CURSE: 0,
};

export const SELL_PCT = [0, 0.02, 0.05, 0.08] as const;
export const FEE_RATE = 0.001; // 0.1% spot fee
export const LOT_STEP = 0.00001; // BTC spot lot size

/** Round a BTC quantity DOWN to the exchange lot step. */
export function snapLot(qty: number): number {
  if (!(qty > 0)) return 0;
  return Number((Math.floor(qty / LOT_STEP + 1e-9) * LOT_STEP).toFixed(5));
}

export function buyRegime(ahr: number, t: Thresholds): Regime {
  if (ahr < t.buyT1) return 'BLOOD_MOON';
  if (ahr < t.buyT2) return 'TWILIGHT';
  if (ahr <= t.buyT3) return 'WANING';
  return 'SILENT';
}

export function sellTier(mvrv: number, t: Thresholds): 0 | 1 | 2 | 3 {
  if (mvrv >= t.sellT3) return 3;
  if (mvrv >= t.sellT2) return 2;
  if (mvrv >= t.sellT1) return 1;
  return 0;
}

/** Iron Rule: MVRV >= sellT1 forces sell-only regardless of AHR999. */
export function regimeOf(ahr: number, mvrv: number, t: Thresholds): Regime {
  return sellTier(mvrv, t) > 0 ? 'FOMO_CURSE' : buyRegime(ahr, t);
}

export function floorQty(peakHoldings: number, ratio = FLOOR_RATIO): number {
  return peakHoldings * ratio;
}

export function sellableQty(holdings: number, peakHoldings: number, ratio = FLOOR_RATIO): number {
  return Math.max(0, holdings - floorQty(Math.max(peakHoldings, holdings), ratio));
}

/** Weeks of 1.75x Blood Moon buying the reserve pool can fund. */
export function runwayWeeks(reserve: number, weeklyBudget: number): number {
  if (weeklyBudget <= 0) return 0;
  return reserve / (weeklyBudget * BUY_MULT.BLOOD_MOON);
}

export type TriggerCode = 'buyT1' | 'buyT2' | 'buyT3' | 'sellT1' | 'sellT2' | 'sellT3';
export interface Trigger {
  code: TriggerCode;
  threshold: number;
  price: number;
  pct: number; // vs current price
}

/**
 * Price at which each threshold is crossed, from today's anchor:
 * AHR999 ∝ price² (both factors are price ratios over a short horizon),
 * MVRV = price / realizedPrice.
 */
export function triggerPrices(price: number, ahr: number, mvrv: number, t: Thresholds): Trigger[] {
  const realized = price / mvrv;
  const fromAhr = (th: number) => price * Math.sqrt(th / ahr);
  const list: [TriggerCode, number, number][] = [
    ['buyT1', t.buyT1, fromAhr(t.buyT1)],
    ['buyT2', t.buyT2, fromAhr(t.buyT2)],
    ['buyT3', t.buyT3, fromAhr(t.buyT3)],
    ['sellT1', t.sellT1, t.sellT1 * realized],
    ['sellT2', t.sellT2, t.sellT2 * realized],
    ['sellT3', t.sellT3, t.sellT3 * realized],
  ];
  return list.map(([code, threshold, p]) => ({ code, threshold, price: p, pct: p / price - 1 }));
}

export interface DecreeInput {
  price: number;
  ahr: number;
  mvrv: number;
  weeklyBudget: number;
  thresholds: Thresholds;
  holdings: number;
  peakHoldings: number;
  reserve: number;
}

export interface Decree {
  regime: Regime;
  price: number;
  buyMultiplier: number;
  buyQuote: number; // quote spent incl. fee
  buyQty: number; // lot-snapped
  fee: number;
  reserveAdd: number; // + saved to reserve, − drawn from reserve
  sellTier: 0 | 1 | 2 | 3;
  sellPct: number;
  sellQty: number; // lot-snapped, clamped to sellable
  sellProceeds: number; // net of fee
  sellableQty: number;
  floorQty: number;
  floorRatio: number;
  raidRatio: number;
  floorClamped: boolean;
  runwayWeeks: number;
  raidQuote: number; // part of the buy funded from the reserve pool
}

export function decide(i: DecreeInput): Decree {
  const t = i.thresholds;
  const regime = regimeOf(i.ahr, i.mvrv, t);
  const tier = sellTier(i.mvrv, t);
  const mult = BUY_MULT[regime];

  // Buy: budget × mult (+ raid share of reserve in Blood Moon), capped at cash on hand.
  const cash = i.reserve + i.weeklyBudget;
  const target = Math.min(cash, i.weeklyBudget * mult + (regime === 'BLOOD_MOON' ? i.reserve * t.raid : 0));
  const rawQty = i.price > 0 ? (target * (1 - FEE_RATE)) / i.price : 0;
  const buyQty = snapLot(rawQty);
  const gross = buyQty * i.price;
  const buyFee = buyQty > 0 ? gross * FEE_RATE : 0;
  const buyQuote = buyQty > 0 ? gross + buyFee : 0;

  // Sell.
  const peak = Math.max(i.peakHoldings, i.holdings);
  const fl = floorQty(peak, t.floor);
  const sellable = sellableQty(i.holdings, peak, t.floor);
  const wanted = i.holdings * SELL_PCT[tier];
  const floorClamped = wanted > sellable + 1e-12;
  const sellQty = snapLot(Math.min(wanted, sellable));
  const sellProceeds = sellQty * i.price * (1 - FEE_RATE);

  const reserveAdd = regime === 'FOMO_CURSE' ? i.weeklyBudget + sellProceeds : i.weeklyBudget - buyQuote;

  return {
    regime,
    price: i.price,
    buyMultiplier: mult,
    buyQuote,
    buyQty,
    fee: tier > 0 ? sellQty * i.price * FEE_RATE : buyFee,
    reserveAdd,
    sellTier: tier,
    sellPct: SELL_PCT[tier],
    sellQty,
    sellProceeds,
    sellableQty: sellable,
    floorQty: fl,
    floorRatio: t.floor,
    raidRatio: t.raid,
    floorClamped,
    runwayWeeks: runwayWeeks(i.reserve + reserveAdd, i.weeklyBudget),
    raidQuote: Math.max(0, buyQuote - i.weeklyBudget),
  };
}

export const REGIME_COLOR: Record<Regime, string> = {
  BLOOD_MOON: '#E11D48',
  TWILIGHT: '#8B5CF6',
  WANING: '#F59E0B',
  SILENT: '#64748B',
  FOMO_CURSE: '#F97316',
};
