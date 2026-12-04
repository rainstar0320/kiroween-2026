// EN / 中文 dictionaries and decree formatters. The engine returns codes; text lives here.
import type { Decree, PresetId, Regime } from './engine/strategy';
import type { SeanceId, SourceId } from './engine/market';

export type Lang = 'en' | 'zh';

export const fmtUsd = (n: number, digits = 0) =>
  (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** BTC quantity, 5 decimals (0.00001 lot). */
export const fmtQty = (n: number) => n.toFixed(5);
export const fmtPct = (n: number, digits = 1) => (n >= 0 ? '+' : '') + (n * 100).toFixed(digits) + '%';

type TarotKey = 'BLOOD_MOON' | 'TEMPERANCE' | 'HERMIT' | 'DEVIL';

const en = {
  title: 'Blood Moon DCA',
  subtitle: 'Haunted Alchemical DCA Terminal',
  live: 'LIVE',
  seance: 'SÉANCE',
  soundOn: 'Chimes on',
  soundOff: 'Chimes muted',
  sections: {
    astrolabe: { num: 'I', title: 'The Eclipse Astrolabe' },
    decree: { num: 'II', title: "The Alchemist's Decree" },
    chronicles: { num: 'III', title: 'Chronicles of Blood & Gold' },
    crypt: { num: 'IV', title: 'The Sacred Crypt' },
    observatory: { num: 'XXI', title: 'The World Observatory' },
  },
  regimes: {
    BLOOD_MOON: { name: 'Blood Moon', tag: 'Deep undervalued', omen: 'The eclipse bleeds. Accumulate with both hands.' },
    TWILIGHT: { name: 'Twilight Harvest', tag: 'Normal undervalued', omen: 'Steady dusk. Keep the ritual.' },
    WANING: { name: 'Waning Vigil', tag: 'Slightly expensive', omen: 'The moon wanes. Buy half, hoard the rest.' },
    SILENT: { name: 'Silent Vigil', tag: 'Overheated', omen: 'Hold your breath. Every coin goes to the reserve.' },
    FOMO_CURSE: { name: 'FOMO Curse', tag: 'Sell-only', omen: 'Greed walks the halls. Buying is chained.' },
  } as Record<Regime, { name: string; tag: string; omen: string }>,
  tarot: {
    BLOOD_MOON: { num: 'XVIII', name: 'The Blood Moon', motto: 'Fill the twin chalices while the sky bleeds.' },
    TEMPERANCE: { num: 'XIV', name: 'Temperance', motto: 'Pour starlight slowly. Patience is the elixir.' },
    HERMIT: { num: 'IX', name: 'The Hermit', motto: 'Lantern low, vault sealed. Wait in the mist.' },
    DEVIL: { num: 'XV', name: "The Devil's Greed", motto: 'The crown shatters. Sell to the chained altar.' },
  } as Record<TarotKey, { num: string; name: string; motto: string }>,
  presets: {
    balanced: 'Balanced',
    conservative: 'Conservative',
    hunter: 'Blood Hunter',
    custom: 'Custom ritual',
  } as Record<PresetId, string>,
  strategy: 'Strategy',
  sources: {
    label: 'Sources',
    binance: 'Binance',
    okx: 'OKX',
    coinmetrics: 'CoinMetrics',
    '9992100': '9992100.xyz',
    'alternative.me': 'Alternative.me',
    anchor: 'Real anchor',
    none: '—',
    viaProxy: 'Live via /api/market',
    viaDirect: 'Live Binance + real anchor',
    viaAnchor: 'Latest real anchor',
    viaSeance: 'Real history',
  } as Record<SourceId | 'label' | 'viaProxy' | 'viaDirect' | 'viaAnchor' | 'viaSeance', string>,
  market: {
    price: 'Price',
    change: '24h',
    fgi: 'Fear & Greed',
    ahr: 'AHR999',
    mvrv: 'MVRV',
    realized: 'Realized price',
    refresh: 'Refresh',
    budget: 'Weekly budget',
    reserve: 'Reserve pool',
    seanceTitle: 'Séance Simulator',
    seanceHint: 'Summon a real past week. Drag the sliders to bend fate.',
    seances: {
      ftx2022: { name: '2022 FTX Blood Moon', desc: 'Capitulation after the FTX collapse' },
      twilight2024: { name: '2024 Yen-Crash Twilight', desc: 'Carry-trade unwind, mid-cycle dip' },
      peak2021: { name: '2021 Peak FOMO Curse', desc: 'All-time-high euphoria' },
    } as Record<SeanceId, { name: string; desc: string }>,
    fear: ['Extreme Fear', 'Fear', 'Neutral', 'Greed', 'Extreme Greed'],
  },
  compass: {
    buyZone: 'Buy',
    sellZone: 'Sell',
  },
  decree: {
    buy: 'Buy',
    sell: 'Sell',
    fee: 'Fee (0.1%)',
    toReserve: 'Reserve flow',
    floor: 'Sacred floor',
    sellable: 'Sellable',
    runway: 'Reserve runway',
    weeks: 'weeks',
    chained: 'Buying chained by the Iron Rule',
    ironRule: 'Iron Rule: MVRV ≥ sell tier 1 forces sell-only, whatever AHR999 says.',
    seal: "Seal Today's Decree",
    tier: 'Tier',
    none: 'None',
  },
  backtest: {
    fixed: 'Blind Fixed DCA',
    quant: 'Blood Moon Quant DCA',
    finalValue: 'Final value',
    avgCost: 'Avg cost',
    reserve: 'Reserve cash',
    mdd: 'Max drawdown',
    outperf: 'Outperformance',
    invested: 'Capital in',
    weeks: 'weeks',
    sells: 'tier sells',
    raids: 'blood raids',
    range: (a: string, b: string) => `Real weekly data ${a} → ${b}`,
    raidRule: (pct: number) => `Blood Moon weeks deploy 1.75× budget + ${pct}% of the reserve.`,
    price: 'Price',
  },
  crypt: {
    holdings: 'Holdings',
    peak: 'Peak',
    floor: 'Floor',
    sellable: 'Sellable',
    avgCost: 'Avg cost',
    value: 'Value',
    pnl: 'Unrealized',
    add: 'Inscribe trade',
    date: 'Date',
    side: 'Side',
    qty: 'Qty',
    price: 'Price',
    buy: 'BUY',
    sell: 'SELL',
    fee: 'Fee',
    exportCsv: 'Export CSV',
    importCsv: 'Import CSV',
    resetDemo: 'Reset demo',
    clear: 'Clear vault',
    confirmClear: 'Clear every trade from the crypt?',
    empty: 'The crypt is empty. Inscribe your first trade.',
    imported: (n: number) => `Imported ${n} trades.`,
    chainedBuy: 'Iron Rule active: this buy breaks the FOMO Curse discipline.',
    floorBar: (pct: number) => `Floor ${pct}% of peak`,
  },
  seal: {
    title: 'Spectral Seal',
    body: (qty: string, sellable: string, pct = 30) =>
      `Selling ${qty} BTC breaks the ${pct}% Sacred Vault Floor. Only ${sellable} BTC is sellable.`,
    confirm: 'Break the seal anyway',
    cancel: 'Keep the floor',
  },
  modal: {
    title: 'Decree of the Blood Moon',
    regime: 'Regime',
    action: 'Action',
    copy: 'Copy',
    copied: 'Copied',
    close: 'Close',
    sign: 'Sealed by the Observatory',
  },
  footer: 'Kiroween 2026 · Not financial advice',
  audio: { sfxOn: 'Sound effects on (M)', sfxOff: 'Sound effects off (M)', windOn: 'Wind pad on', windOff: 'Wind pad off' },
  a11y: { delete: 'Delete trade', close: 'Close' },
  loading: 'Summoning live data…',
  windows: {
    full: '2020–2026 Full',
    peak2021: '2021 Peak Entry',
    bear2022: '2022 Bear Bottom',
    last2y: 'Last 2 Years',
  } as Record<'full' | 'peak2021' | 'bear2022' | 'last2y', string>,
  replay: {
    start: '▶ Replay Cycle',
    stop: '■ Stop replay',
    hint: 'Click any week to project it onto the Astrolabe.',
    week: (day: string) => `Projected week ${day}`,
  },
  tempt: (mvrv: string) => `The Iron Rule holds — chasing at MVRV ${mvrv} feeds the whales, not your vault.`,
  tour: { button: 'Tour', title: 'Demo Tour', running: 'Demo Tour running — click anywhere to stop', step1: 'Live Blood Moon', step2: '2021 Peak FOMO Curse', step3: "Collector's Decree Card" },
  vault: {
    costVsMarket: 'Cost vs Market',
    avgCost: 'Avg cost',
    market: 'Market',
    allocation: 'Vault Allocation',
    holdings: 'Holdings value',
    reserve: 'Dry powder',
    total: 'Total',
  },
  radar: {
    title: 'Trigger Price Radar',
    now: 'Now',
    nextUp: 'Next ↑',
    nextDown: 'Next ↓',
    none: 'No line in range',
    note: "From today's real anchor: AHR999 ∝ price², MVRV = price ÷ realized price.",
    lines: {
      buyT1: { short: 'Blood', up: 'Exit Blood Moon', down: 'Enter Blood Moon' },
      buyT2: { short: 'Twilight', up: 'Enter Waning Vigil', down: 'Enter Twilight Harvest' },
      buyT3: { short: 'Vigil', up: 'Enter Silent Vigil', down: 'Enter Waning Vigil' },
      sellT1: { short: 'Sell I', up: 'Enter FOMO Sell Tier 1', down: 'Lift the FOMO Curse' },
      sellT2: { short: 'Sell II', up: 'Enter Sell Tier 2', down: 'Back to Sell Tier 1' },
      sellT3: { short: 'Sell III', up: 'Enter Sell Tier 3', down: 'Back to Sell Tier 2' },
    } as Record<'buyT1' | 'buyT2' | 'buyT3' | 'sellT1' | 'sellT2' | 'sellT3', { short: string; up: string; down: string }>,
  },
  execute: {
    button: "Execute Today's Decree",
    title: 'Execute the Decree',
    nothing: 'Today the decree asks for no trade. Inscribe one by hand if you wish.',
    applyReserve: (amount: string) => `Apply reserve pool flow (${amount})`,
    confirm: 'Inscribe into the Crypt',
    breakSeal: 'Break the seal and inscribe',
    floorWarn: (sellable: string) => `Above the Sacred Floor. Only ${sellable} BTC is sellable.`,
    total: 'Total',
  },
  ritual: {
    open: 'Custom ritual',
    title: 'Custom Ritual Thresholds',
    hint: 'Edit any line. Decree, radar and the real 2020–2026 backtest recalculate live.',
    buy: 'Buy lines (AHR999)',
    sell: 'Sell lines (MVRV)',
    floor: 'Sacred Floor %',
    raid: 'Blood Moon raid %',
    reset: 'Reset to Balanced',
    close: 'Close',
    custom: 'Custom ritual',
    issues: {
      buyOrder: 'Buy lines must rise: T1 < T2 ≤ T3.',
      sellOrder: 'Sell lines must rise: T1 < T2 < T3.',
      ratio: 'Floor must be 0–99%, raid 0–100%.',
    } as Record<'buyOrder' | 'sellOrder' | 'ratio', string>,
  },
  card: {
    title: "Collector's Decree Card",
    poster: 'Tarot Poster 3:4',
    battle: 'X Battle Card 16:9',
    download: 'Download high-res PNG',
    copyPost: 'Copy X post',
    share: 'Share on X',
    copied: 'Copied',
    rendering: 'Rendering…',
    action: "Today's Decree",
    alpha: (out: string, dd: string) => `${out} vs Blind DCA · ${dd} Max DD`,
    alphaLabel: 'Real 2020–2026 backtest',
    serial: 'Seal No.',
    price: 'Price',
    tweet: (p: { regime: string; price: string; ahr: string; mvrv: string; fgi: number; action: string; alpha: string }) =>
      `🩸🌕 ${p.regime} over Bitcoin\n\n💰 BTC ${p.price}\n🜂 AHR999 ${p.ahr} · ⚖️ MVRV ${p.mvrv} · 😱 FGI ${p.fgi}\n\n📜 Decree: ${p.action}\n📈 Real 2020–2026 backtest: ${p.alpha}\n\n#BloodMoonDCA #Kiroween #BTC #Bitcoin #DCA`,
  },
};

export type Dict = typeof en;

const zh: Dict = {
  title: '血月炼金罗盘',
  subtitle: '暗黑量化定投终端',
  live: '实时',
  seance: '通灵',
  soundOn: '钟声开启',
  soundOff: '钟声静音',
  sections: {
    astrolabe: { num: 'I', title: '血月炼金星盘' },
    decree: { num: 'II', title: '今日炼金谕令' },
    chronicles: { num: 'III', title: '血与金之编年史' },
    crypt: { num: 'IV', title: '灵魂底仓地窖' },
    observatory: { num: 'XXI', title: '世界观测台' },
  },
  regimes: {
    BLOOD_MOON: { name: '血月深跌', tag: '深度低估', omen: '月蚀泣血，双手收集筹码。' },
    TWILIGHT: { name: '暮光定投', tag: '正常低估', omen: '暮色平稳，坚守仪式。' },
    WANING: { name: '残月减半', tag: '偏贵过渡', omen: '月相渐亏，半数买入，余款入库。' },
    SILENT: { name: '静默观望', tag: '过热观望', omen: '屏息以待，全部预算存入备用金池。' },
    FOMO_CURSE: { name: '贪婪诅咒·只卖不买', tag: '只卖不买', omen: '贪婪游荡，买入已被锁链封印。' },
  },
  tarot: {
    BLOOD_MOON: { num: 'XVIII', name: '血月', motto: '天穹泣血，斟满双生圣杯' },
    TEMPERANCE: { num: 'XIV', name: '节制', motto: '缓泻星辉，耐心即灵药' },
    HERMIT: { num: 'IX', name: '隐士', motto: '提灯低垂，封窖静候银雾' },
    DEVIL: { num: 'XV', name: '贪婪恶魔', motto: '王冠碎裂，只向锁链献筹' },
  },
  presets: {
    balanced: '标准均衡',
    conservative: '偏保守早止盈',
    hunter: '血月猎手激进',
    custom: '自定义仪式',
  },
  strategy: '策略流派',
  sources: {
    label: '数据源',
    binance: 'Binance',
    okx: 'OKX',
    coinmetrics: 'CoinMetrics',
    '9992100': '9992100.xyz',
    'alternative.me': 'Alternative.me',
    anchor: '真实锚点',
    none: '—',
    viaProxy: '实时 · /api/market',
    viaDirect: '实时 Binance + 真实锚点',
    viaAnchor: '最新真实锚点',
    viaSeance: '真实历史',
  },
  market: {
    price: '价格',
    change: '24小时',
    fgi: '恐惧贪婪',
    ahr: 'AHR999',
    mvrv: 'MVRV',
    realized: '已实现价格',
    refresh: '刷新',
    budget: '每周预算',
    reserve: '备用金池',
    seanceTitle: '时空通灵模拟器',
    seanceHint: '召唤真实的往昔一周，拖动滑块改写命运。',
    seances: {
      ftx2022: { name: '2022 FTX 血月崩盘', desc: 'FTX 倒闭后的投降式抛售' },
      twilight2024: { name: '2024 日元崩盘暮光', desc: '套息交易平仓，周期中段回调' },
      peak2021: { name: '2021 顶峰贪婪诅咒', desc: '历史新高的狂热顶部' },
    },
    fear: ['极度恐惧', '恐惧', '中性', '贪婪', '极度贪婪'],
  },
  compass: {
    buyZone: '买',
    sellZone: '卖',
  },
  decree: {
    buy: '买入',
    sell: '卖出',
    fee: '手续费 (0.1%)',
    toReserve: '备用金流向',
    floor: '灵魂底仓',
    sellable: '可卖数量',
    runway: '备用金续航',
    weeks: '周',
    chained: '防互搏铁律：买入已封印',
    ironRule: '防互搏铁律：MVRV ≥ 卖出一档时强制只卖不买，无视 AHR999。',
    seal: '生成今日炼金令',
    tier: '档位',
    none: '无',
  },
  backtest: {
    fixed: '无脑固定定投',
    quant: '血月双指标定投',
    finalValue: '最终净值',
    avgCost: '平均成本',
    reserve: '备用金',
    mdd: '最大回撤',
    outperf: '超额收益',
    invested: '投入本金',
    weeks: '周',
    sells: '次分档卖出',
    raids: '次血月突击',
    range: (a: string, b: string) => `真实周度数据 ${a} → ${b}`,
    raidRule: (pct: number) => `血月周投入 1.75 倍预算 + ${pct}% 备用金。`,
    price: '价格',
  },
  crypt: {
    holdings: '持仓',
    peak: '峰值',
    floor: '底仓',
    sellable: '可卖',
    avgCost: '均价',
    value: '市值',
    pnl: '浮动盈亏',
    add: '记录交易',
    date: '日期',
    side: '方向',
    qty: '数量',
    price: '价格',
    buy: '买入',
    sell: '卖出',
    fee: '手续费',
    exportCsv: '导出 CSV',
    importCsv: '导入 CSV',
    resetDemo: '重置演示',
    clear: '清空地窖',
    confirmClear: '确定清空地窖中的全部交易？',
    empty: '地窖空空如也，记录第一笔交易吧。',
    imported: (n: number) => `已导入 ${n} 笔交易。`,
    chainedBuy: '防互搏铁律生效：此笔买入违背贪婪诅咒纪律。',
    floorBar: (pct: number) => `底仓 = 峰值 ${pct}%`,
  },
  seal: {
    title: '幽灵封印',
    body: (qty: string, sellable: string, pct = 30) =>
      `卖出 ${qty} BTC 将击穿 ${pct}% 灵魂底仓，当前仅可卖 ${sellable} BTC。`,
    confirm: '仍要破除封印',
    cancel: '守住底仓',
  },
  modal: {
    title: '血月炼金令',
    regime: '气象',
    action: '操作',
    copy: '复制',
    copied: '已复制',
    close: '关闭',
    sign: '观测台封印',
  },
  footer: 'Kiroween 2026 · 非投资建议',
  audio: { sfxOn: '音效开启（M）', sfxOff: '音效关闭（M）', windOn: '风声开启', windOff: '风声关闭' },
  a11y: { delete: '删除交易', close: '关闭' },
  loading: '正在召唤实时数据…',
  windows: {
    full: '2020–2026 全周期',
    peak2021: '2021 山顶接盘',
    bear2022: '2022 熊市深底',
    last2y: '近 2 年',
  },
  replay: {
    start: '▶ 周期巡礼',
    stop: '■ 停止巡礼',
    hint: '点击任意一周，将其投射到星盘。',
    week: (day: string) => `投射周 ${day}`,
  },
  tempt: (mvrv: string) => `防互搏铁律不可违逆：在 MVRV ${mvrv} 追高，只是给巨鲸献祭。`,
  tour: { button: '导览', title: '极速导览', running: '极速导览进行中，点击任意处停止', step1: '实时血月', step2: '2021 顶峰贪婪诅咒', step3: '典藏炼金令卡' },
  vault: {
    costVsMarket: '均价 vs 市价',
    avgCost: '均价',
    market: '市价',
    allocation: '地窖配置',
    holdings: '持仓市值',
    reserve: '备用金干粉',
    total: '合计',
  },
  radar: {
    title: '触发价雷达',
    now: '现价',
    nextUp: '上方下一线',
    nextDown: '下方下一线',
    none: '范围内无触发线',
    note: '基于今日真实锚点：AHR999 ∝ 价格²，MVRV = 价格 ÷ 已实现价格。',
    lines: {
      buyT1: { short: '血月', up: '脱离血月', down: '进入血月' },
      buyT2: { short: '暮光', up: '进入残月减半', down: '进入暮光定投' },
      buyT3: { short: '观望', up: '进入静默观望', down: '进入残月减半' },
      sellT1: { short: '卖一', up: '进入贪婪卖出一档', down: '解除贪婪诅咒' },
      sellT2: { short: '卖二', up: '进入卖出二档', down: '回到卖出一档' },
      sellT3: { short: '卖三', up: '进入卖出三档', down: '回到卖出二档' },
    },
  },
  execute: {
    button: '执行今日炼金令',
    title: '执行炼金令',
    nothing: '今日炼金令无需交易，如有需要可手动记录。',
    applyReserve: (amount: string) => `同步备用金池变动（${amount}）`,
    confirm: '记入地窖',
    breakSeal: '破除封印并记录',
    floorWarn: (sellable: string) => `已超出灵魂底仓，当前仅可卖 ${sellable} BTC。`,
    total: '合计',
  },
  ritual: {
    open: '自定义仪式',
    title: '自定义仪式阈值',
    hint: '修改任意阈值，今日炼金令、触发价雷达与 2020–2026 真实回测实时重算。',
    buy: '买入线（AHR999）',
    sell: '卖出线（MVRV）',
    floor: '灵魂底仓 %',
    raid: '血月突击 %',
    reset: '恢复标准均衡',
    close: '关闭',
    custom: '自定义仪式',
    issues: {
      buyOrder: '买入线须递增：T1 < T2 ≤ T3。',
      sellOrder: '卖出线须递增：T1 < T2 < T3。',
      ratio: '底仓须在 0–99%，突击须在 0–100%。',
    },
  },
  card: {
    title: '典藏炼金令卡',
    poster: '塔罗海报 3:4',
    battle: 'X 战报横卡 16:9',
    download: '下载高清 PNG',
    copyPost: '复制 X 推文',
    share: '分享到 X',
    copied: '已复制',
    rendering: '绘制中…',
    action: '今日炼金令',
    alpha: (out: string, dd: string) => `较无脑定投 ${out} · 最大回撤 ${dd}`,
    alphaLabel: '2020–2026 真实回测',
    serial: '封印编号',
    price: '价格',
    tweet: (p: { regime: string; price: string; ahr: string; mvrv: string; fgi: number; action: string; alpha: string }) =>
      `🩸🌕 比特币进入「${p.regime}」\n\n💰 BTC ${p.price}\n🜂 AHR999 ${p.ahr} · ⚖️ MVRV ${p.mvrv} · 😱 恐惧贪婪 ${p.fgi}\n\n📜 炼金令：${p.action}\n📈 2020–2026 真实回测：${p.alpha}\n\n#BloodMoonDCA #Kiroween #BTC #比特币 #定投`,
  },
};

export const DICTS: Record<Lang, Dict> = { en, zh };

export function tarotOf(r: Regime): TarotKey {
  if (r === 'BLOOD_MOON') return 'BLOOD_MOON';
  if (r === 'TWILIGHT') return 'TEMPERANCE';
  if (r === 'FOMO_CURSE') return 'DEVIL';
  return 'HERMIT';
}
export type { TarotKey };

export function fearLabel(d: Dict, fgi: number): string {
  const i = fgi < 25 ? 0 : fgi < 45 ? 1 : fgi < 56 ? 2 : fgi < 76 ? 3 : 4;
  return d.market.fear[i];
}

export interface DecreeText {
  headline: string;
  lines: string[];
  warnings: string[];
}

/** Turn a structured Decree into localized headline, detail lines and warnings. */
export function decreeText(lang: Lang, d: Decree, budget: number): DecreeText {
  const a = 'BTC';
  const q = fmtQty(d.buyQty);
  const usd = fmtUsd(d.buyQuote, 2);
  const res = fmtUsd(Math.max(0, d.reserveAdd), 2);
  const raid = fmtUsd(d.raidQuote, 2);
  const sq = fmtQty(d.sellQty);
  const sp = (d.sellPct * 100).toFixed(0) + '%';
  const proceeds = fmtUsd(d.sellProceeds, 2);
  const runway = d.runwayWeeks.toFixed(1);
  const step = '0.00001';
  const rp = Math.round(d.raidRatio * 100);
  const warnings: string[] = [];
  const lines: string[] = [];

  if (lang === 'en') {
    let headline: string;
    switch (d.regime) {
      case 'BLOOD_MOON':
        headline = `Blood Moon rises — raid buy: ${q} ${a} for ${usd}`;
        break;
      case 'TWILIGHT':
        headline = `Twilight Harvest — buy 1.0x: ${q} ${a} for ${usd}`;
        break;
      case 'WANING':
        headline = `Waning Vigil — buy 0.5x: ${q} ${a} for ${usd}, ${res} to reserve`;
        break;
      case 'SILENT':
        headline = `Silent Vigil — no buy. ${fmtUsd(budget, 2)} to reserve`;
        break;
      default:
        headline = `FOMO Curse — sell-only. Tier ${d.sellTier}: sell ${sp} = ${sq} ${a} (≈${proceeds})`;
    }
    if (d.regime === 'FOMO_CURSE') {
      lines.push(`Buying is chained. Full ${fmtUsd(budget, 2)} budget flows to the reserve pool.`);
      lines.push(`Sacred floor: ${fmtQty(d.floorQty)} ${a} locked; sellable ${fmtQty(d.sellableQty)} ${a}.`);
    } else {
      lines.push(`Fee ${fmtUsd(d.fee, 2)}; lot-snapped to ${step} ${a}.`);
      if (d.raidQuote > 0.005) lines.push(`${raid} drawn from the reserve: 1.75× budget + ${rp}% of reserve.`);
      else if (d.reserveAdd > 0.005) lines.push(`${res} saved to the reserve pool.`);
    }
    lines.push(`Reserve can fund ${runway} weeks of 1.75x Blood Moon buying.`);
    if (d.floorClamped && d.sellTier > 0) warnings.push(`Sell clamped by the ${Math.round(d.floorRatio * 100)}% Sacred Vault Floor.`);
    if (d.buyMultiplier > 0 && d.buyQty === 0) warnings.push('Budget is below one exchange lot. Nothing to buy.');
    if (d.runwayWeeks < 4) warnings.push('Reserve runway is thin. Fewer than 4 Blood Moon weeks.');
    return { headline, lines, warnings };
  }

  let headline: string;
  switch (d.regime) {
    case 'BLOOD_MOON':
      headline = `血月升起 —— 突击买入：${q} ${a}，花费 ${usd}`;
      break;
    case 'TWILIGHT':
      headline = `暮光定投 —— 1.0 倍买入：${q} ${a}，花费 ${usd}`;
      break;
    case 'WANING':
      headline = `残月减半 —— 0.5 倍买入：${q} ${a}，花费 ${usd}，${res} 存入备用金`;
      break;
    case 'SILENT':
      headline = `静默观望 —— 不买入，${fmtUsd(budget, 2)} 全部存入备用金`;
      break;
    default:
      headline = `贪婪诅咒 —— 只卖不买。卖出${d.sellTier}档：卖出 ${sp} = ${sq} ${a}（约 ${proceeds}）`;
  }
  if (d.regime === 'FOMO_CURSE') {
    lines.push(`买入已被封印，${fmtUsd(budget, 2)} 周预算全部流入备用金池。`);
    lines.push(`灵魂底仓锁定 ${fmtQty(d.floorQty)} ${a}，可卖 ${fmtQty(d.sellableQty)} ${a}。`);
  } else {
    lines.push(`手续费 ${fmtUsd(d.fee, 2)}；数量已对齐至 ${step} ${a} 步长。`);
    if (d.raidQuote > 0.005) lines.push(`从备用金调用 ${raid}：1.75 倍预算 + ${rp}% 备用金。`);
    else if (d.reserveAdd > 0.005) lines.push(`${res} 存入备用金池。`);
  }
  lines.push(`备用金可支撑 ${runway} 周 1.75 倍血月抄底。`);
  if (d.floorClamped && d.sellTier > 0) warnings.push(`卖出数量已被 ${Math.round(d.floorRatio * 100)}% 灵魂底仓截断。`);
  if (d.buyMultiplier > 0 && d.buyQty === 0) warnings.push('预算低于最小下单步长，无法买入。');
  if (d.runwayWeeks < 4) warnings.push('备用金续航不足 4 周血月抄底。');
  return { headline, lines, warnings };
}
