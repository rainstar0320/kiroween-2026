// GET /api/market — live Bitcoin (BTC) data, CORS-free.
// Runs as a Vercel Function (Web signature) and as Vite dev/preview middleware
// (see vite.config.ts). Every field falls back to the latest REAL anchor
// written by scripts/fetch-real-data.mjs.
import { FALLBACK } from './_anchors.js';

export interface LiveMarket {
  asset: 'BTC';
  price: number;
  change24h: number;
  ahr: number;
  mvrv: number;
  realizedPrice: number;
  fgi: number | null;
  asOf: string;
  sources: {
    price: 'binance' | 'okx' | 'anchor';
    mvrv: 'coinmetrics' | 'anchor';
    ahr: '9992100' | 'anchor';
    fgi: 'alternative.me' | 'none';
  };
}

const CM = 'https://community-api.coinmetrics.io/v4/timeseries/asset-metrics';

async function json<T>(url: string, ms = 8000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': 'blood-moon-dca/1.0' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function livePrice(): Promise<{ price: number; change24h: number; src: 'binance' | 'okx' }> {
  try {
    const t = await json<{ lastPrice: string; priceChangePercent: string }>(
      'https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT',
    );
    const price = Number(t.lastPrice);
    if (price > 0) return { price, change24h: Number(t.priceChangePercent) || 0, src: 'binance' };
  } catch {
    /* try OKX */
  }
  const o = await json<{ data: { last: string; open24h: string }[] }>('https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT');
  const last = Number(o.data?.[0]?.last);
  const open = Number(o.data?.[0]?.open24h);
  if (!(last > 0)) throw new Error('no price');
  return { price: last, change24h: open > 0 ? (last / open - 1) * 100 : 0, src: 'okx' };
}

/** Latest CoinMetrics day: realized price = PriceUSD / CapMVRVCur. */
async function realizedPrice(): Promise<number> {
  const j = await json<{ data: { PriceUSD?: string; CapMVRVCur?: string }[] }>(`${CM}?assets=btc&metrics=CapMVRVCur,PriceUSD&page_size=1`);
  const r = j.data[j.data.length - 1];
  const price = Number(r.PriceUSD);
  const mvrv = Number(r.CapMVRVCur);
  if (!(price > 0) || !(mvrv > 0)) throw new Error('bad cm row');
  return price / mvrv;
}

/** 9992100.xyz new-fit AHR999 and the price it was computed at. */
async function ahrAnchor(): Promise<{ ahr: number; price: number }> {
  const c = await json<{ signal: { ahr: number }; latest: { price: number } }>('https://9992100.xyz/btc/data/v28/core.json');
  if (!(c.signal?.ahr > 0) || !(c.latest?.price > 0)) throw new Error('bad core');
  return { ahr: c.signal.ahr, price: c.latest.price };
}

export async function getMarket(): Promise<LiveMarket> {
  const [px, rp, ref, fng] = await Promise.allSettled([
    livePrice(),
    realizedPrice(),
    ahrAnchor(),
    json<{ data: { value: string }[] }>('https://api.alternative.me/fng/?limit=1'),
  ]);

  const price = px.status === 'fulfilled' ? px.value.price : FALLBACK.price;
  const realized = rp.status === 'fulfilled' ? rp.value : FALLBACK.realizedPrice;
  const a = ref.status === 'fulfilled' ? ref.value : { ahr: FALLBACK.ahrRef, price: FALLBACK.ahrRefPrice };
  const fgiVal = fng.status === 'fulfilled' ? Number(fng.value.data?.[0]?.value) : NaN;

  return {
    asset: 'BTC',
    price,
    change24h: px.status === 'fulfilled' ? px.value.change24h : 0,
    // AHR999 ∝ price² within a day (both factors are price ratios).
    ahr: a.ahr * (price / a.price) ** 2,
    mvrv: price / realized,
    realizedPrice: realized,
    fgi: fgiVal >= 0 && fgiVal <= 100 ? fgiVal : null,
    asOf: new Date().toISOString(),
    sources: {
      price: px.status === 'fulfilled' ? px.value.src : 'anchor',
      mvrv: rp.status === 'fulfilled' ? 'coinmetrics' : 'anchor',
      ahr: ref.status === 'fulfilled' ? '9992100' : 'anchor',
      fgi: Number.isFinite(fgiVal) ? 'alternative.me' : 'none',
    },
  };
}

// Vercel Function (Web signature).
export async function GET(): Promise<Response> {
  return new Response(JSON.stringify(await getMarket()), {
    headers: {
      'content-type': 'application/json',
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
