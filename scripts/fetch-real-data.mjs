#!/usr/bin/env node
// Fetch REAL Bitcoin (BTC) history and anchors, then write:
//   src/engine/realHistory.json  (weekly observations + latest daily anchors)
//   api/_anchors.ts              (fit constants the live proxy needs)
//
// Sources (free, keyless):
//   CoinMetrics Community API  - daily PriceUSD + CapMVRVCur
//   9992100.xyz                - BTC new-fit AHR999 anchor (signal.ahr, latest.price)
//   Alternative.me             - Fear & Greed Index
//
// Usage: node scripts/fetch-real-data.mjs

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '2019-06-01';
const WEEKLY_FROM = '2020-01-01';
const DAY = 86400000;
const BTC_GENESIS = Date.UTC(2009, 0, 3);
const BTC_EXP = 5.3;

async function getJson(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'blood-moon-dca/1.0' } });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((ok) => setTimeout(ok, 1500 * i));
    }
  }
}

async function coinMetrics(asset) {
  let url =
    `https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=${asset}` +
    `&metrics=CapMVRVCur,PriceUSD&start_time=${START}&page_size=5000&paging_from=start`;
  const rows = [];
  while (url) {
    const j = await getJson(url);
    rows.push(...j.data);
    url = j.next_page_url || null;
  }
  const out = rows
    .map((r) => ({ t: Date.parse(r.time), price: Number(r.PriceUSD), mvrv: Number(r.CapMVRVCur) }))
    .filter((r) => r.price > 0 && r.mvrv > 0)
    .sort((a, b) => a.t - b.t);
  // de-dup days
  return out.filter((r, i) => i === 0 || r.t !== out[i - 1].t);
}

/** 200-day geometric mean via log prefix sums. null until 200 days exist. */
function ma200Geo(series) {
  const pre = [0];
  for (const r of series) pre.push(pre[pre.length - 1] + Math.log(r.price));
  return series.map((_, i) => (i >= 199 ? Math.exp((pre[i + 1] - pre[i - 199]) / 200) : null));
}

const iso = (t) => new Date(t).toISOString().slice(0, 10);
const r4 = (x) => Math.round(x * 1e4) / 1e4;
const r2 = (x) => Math.round(x * 100) / 100;

function weekly(series, ma, ahr, fgiByDay) {
  const from = Date.parse(WEEKLY_FROM + 'T00:00:00Z');
  const pts = [];
  const last = series.length - 1;
  for (let i = 0; i <= last; i++) {
    const t = series[i].t;
    if (t < from || ma[i] == null) continue;
    const onStep = Math.round((t - from) / DAY) % 7 === 0;
    const day = iso(t);
    const fgi = fgiByDay.get(day);
    if (onStep || i === last) pts.push([day, r2(series[i].price), r4(ahr[i]), r4(series[i].mvrv), fgi ?? null]);
  }
  return pts;
}

function anchor(series, ma, extra) {
  const i = series.length - 1;
  const p = series[i].price;
  return {
    mvrvDay: iso(series[i].t),
    price: r2(p),
    mvrv: r4(series[i].mvrv),
    realizedPrice: r2(p / series[i].mvrv),
    ma200Geo: r2(ma[i]),
    ...extra,
  };
}

async function main() {
  console.log('Fetching CoinMetrics BTC, 9992100.xyz, Alternative.me ...');
  const [btc, core, fng] = await Promise.all([
    coinMetrics('btc'),
    getJson('https://9992100.xyz/btc/data/v28/core.json'),
    getJson('https://api.alternative.me/fng/?limit=0').catch(() => null),
  ]);
  const fgiByDay = new Map(
    (fng?.data ?? []).map((d) => [iso(Number(d.timestamp) * 1000), Number(d.value)]),
  );

  // ---- BTC new-fit AHR999 anchored to 9992100.xyz ----
  const ahrRef = Number(core?.signal?.ahr);
  const pRef = Number(core?.latest?.price);
  const ahrDay = String(core?.signal?.day);
  if (!(ahrRef > 0) || !(pRef > 0)) throw new Error('9992100.xyz anchor missing signal.ahr / latest.price');
  const btcMa = ma200Geo(btc);
  const lastMa = btcMa[btcMa.length - 1];
  const fitToday = (pRef * pRef) / (lastMa * ahrRef);
  const lastAgeBtc = (Date.parse(ahrDay + 'T00:00:00Z') - BTC_GENESIS) / DAY;
  const btcAhr = btc.map((r, i) => {
    if (btcMa[i] == null) return null;
    const fit = fitToday * (((r.t - BTC_GENESIS) / DAY / lastAgeBtc) ** BTC_EXP);
    return (r.price / btcMa[i]) * (r.price / fit);
  });

  const fgi = Number(fng?.data?.[0]?.value);

  const out = {
    generatedAt: new Date().toISOString(),
    asset: 'BTC',
    sources: {
      coinmetrics: 'https://community-api.coinmetrics.io/v4 (PriceUSD, CapMVRVCur)',
      ahr999: 'https://9992100.xyz/btc/data/v28/core.json (signal.ahr, latest.price)',
      fgi: 'https://api.alternative.me/fng/',
    },
    fgi: fgi >= 0 && fgi <= 100 ? { value: fgi, day: iso(Number(fng.data[0].timestamp) * 1000) } : null,
    fields: ['day', 'price', 'ahr', 'mvrv', 'fgi'],
    anchor: anchor(btc, btcMa, {
      ahrDay,
      ahrRef: r4(ahrRef),
      ahrRefPrice: r2(pRef),
      fitToday: r2(fitToday),
      fitExponent: BTC_EXP,
      genesis: '2009-01-03',
    }),
    weekly: weekly(btc, btcMa, btcAhr, fgiByDay),
  };

  await mkdir(resolve(ROOT, 'src/engine'), { recursive: true });
  await writeFile(resolve(ROOT, 'src/engine/realHistory.json'), JSON.stringify(out));

  const anchorsTs =
    `// GENERATED by scripts/fetch-real-data.mjs on ${out.generatedAt}. Do not edit.\n` +
    `export const BTC_FIT = { genesisMs: ${BTC_GENESIS}, fitToday: ${fitToday}, lastAgeDays: ${lastAgeBtc}, exponent: ${BTC_EXP} };\n` +
    `export const FALLBACK = ${JSON.stringify(out.anchor)};\n`;
  await writeFile(resolve(ROOT, 'api/_anchors.ts'), anchorsTs);

  const w = out.weekly;
  console.log(`BTC: ${w.length} weekly points ${w[0][0]} -> ${w[w.length - 1][0]}`, out.anchor);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});