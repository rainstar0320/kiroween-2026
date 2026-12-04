import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Copy, Check, Lock, X, Download, Share2, LayoutTemplate } from 'lucide-react';
import { ASSET, FEE_RATE, REGIME_COLOR, snapLot, type Decree } from '../engine/strategy';
import type { Side, Trade } from '../engine/portfolio';
import { uid } from '../engine/portfolio';
import { decreeText, fmtQty, fmtUsd, tarotOf, type Dict, type Lang } from '../i18n';
import { play } from '../audio';
import { renderCard, serialOf, type CardLayout } from '../card';
import { WaxSeal } from './Atmosphere';
import { TarotSvg } from './TarotCard';

function Shell({ onClose, children, accent, wide, closeLabel }: { onClose: () => void; children: ReactNode; accent: string; wide?: boolean; closeLabel: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm fade-up" onClick={onClose}>
      <div
        className={`grimoire relative w-full ${wide ? 'max-w-5xl p-5' : 'max-w-md p-7'} max-h-[96vh] overflow-y-auto overflow-x-hidden`}
        style={{ boxShadow: `inset 0 0 0 4px #0c0a10, inset 0 0 0 5px ${accent}99, 0 0 70px -15px ${accent}` }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className="absolute right-3 top-3 text-ash hover:text-bone z-10" onClick={onClose} aria-label={closeLabel}>
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

/** Animated wax-seal slam with expanding arcane ripples. */
function SealSlam({ size = 84 }: { size?: number }) {
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <span className="ripple" />
      <span className="ripple r2" />
      <div className="stamp">
        <WaxSeal size={size} />
      </div>
    </div>
  );
}

export function SealModal({ d, body, onConfirm, onCancel }: { d: Dict; body: string; onConfirm: () => void; onCancel: () => void }) {
  useEffect(() => play('gong'), []);
  return (
    <Shell onClose={onCancel} accent="#F97316" closeLabel={d.a11y.close}>
      <div className="flex flex-col items-center text-center gap-3">
        <div className="h-14 w-14 rounded-full border-2 border-orange-500/70 flex items-center justify-center shadow-[0_0_24px_-4px_#F97316] impact-shake">
          <Lock className="h-7 w-7 text-orange-400" />
        </div>
        <h3 className="font-display text-xl tracking-wider metal-gold">{d.seal.title}</h3>
        <p className="text-sm text-bone/90 leading-relaxed">{body}</p>
        <div className="flex gap-2 mt-2 w-full">
          <button className="btn flex-1 justify-center py-2 border-spectral/60" onClick={onCancel} autoFocus>
            {d.seal.cancel}
          </button>
          <button className="btn flex-1 justify-center py-2 border-orange-500/60 text-orange-300" onClick={onConfirm} data-sfx="none">
            {d.seal.confirm}
          </button>
        </div>
      </div>
    </Shell>
  );
}

/** Pre-filled trade from today's decree. */
export function TradeModal({
  d,
  decree,
  sellable,
  onConfirm,
  onClose,
}: {
  d: Dict;
  decree: Decree;
  sellable: number;
  onConfirm: (t: Trade, reserveDelta: number) => void;
  onClose: () => void;
}) {
  const initSide: Side = decree.sellTier > 0 ? 'SELL' : 'BUY';
  const initQty = initSide === 'SELL' ? decree.sellQty : decree.buyQty;
  const [side, setSide] = useState<Side>(initSide);
  const [qty, setQty] = useState(String(initQty || ''));
  const [price, setPrice] = useState(String(+decree.price.toFixed(2)));
  const [applyReserve, setApplyReserve] = useState(true);
  const [warned, setWarned] = useState(false);

  const q = snapLot(Number(qty));
  const p = Number(price);
  const gross = q * p;
  const fee = gross * FEE_RATE;
  // Reserve flow: buys draw anything above this week's budget; sells add net proceeds.
  // In FOMO Curse the week's budget is also saved, on top of the sell proceeds.
  const savedBudget = decree.regime === 'FOMO_CURSE' ? decree.reserveAdd - decree.sellProceeds : 0;
  const delta = side === 'BUY' ? decree.reserveAdd + (decree.buyQuote - (gross + fee)) : gross - fee + savedBudget;
  const over = side === 'SELL' && q > sellable + 1e-12;
  const nothing = decree.buyQty === 0 && decree.sellQty === 0;

  function submit() {
    if (!(q > 0) || !(p > 0)) return;
    if (over && !warned) {
      setWarned(true);
      play('gong');
      return;
    }
    onConfirm(
      { id: uid(), date: new Date().toISOString().slice(0, 10), asset: ASSET, side, qty: q, price: p, fee: +fee.toFixed(2) },
      applyReserve ? delta : 0,
    );
  }

  return (
    <Shell onClose={onClose} accent={REGIME_COLOR[decree.regime]} closeLabel={d.a11y.close}>
      <h3 className="font-display text-xl tracking-[0.15em] metal-gold text-center">{d.execute.title}</h3>
      <p className="text-center text-xs mt-1 font-display tracking-wider" style={{ color: REGIME_COLOR[decree.regime] }}>
        {d.regimes[decree.regime].name}
      </p>
      {nothing && <p className="text-xs text-ash text-center mt-3">{d.execute.nothing}</p>}
      <div className="mt-5 space-y-3">
        <div className="inline-flex rounded border border-gold/30 bg-black/40 p-0.5 w-full">
          {(['BUY', 'SELL'] as Side[]).map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              className={`flex-1 px-3 py-1.5 rounded text-xs font-semibold ${side === s ? (s === 'BUY' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-orange-500/20 text-orange-300') : 'text-ash'}`}
            >
              {s === 'BUY' ? d.crypt.buy : d.crypt.sell}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <div className="text-[11px] text-ash mb-1">
              {d.crypt.qty} (BTC)
            </div>
            <input className="field" type="number" min={0} step={0.00001} value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label className="block">
            <div className="text-[11px] text-ash mb-1">{d.crypt.price} (USDT)</div>
            <input className="field" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        </div>
        <div className="stat text-sm space-y-0.5">
          <div className="flex justify-between">
            <span className="text-ash">{d.decree.fee}</span>
            <span className="num">{fmtUsd(fee, 2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ash">{d.execute.total}</span>
            <span className="num">{fmtUsd(side === 'BUY' ? gross + fee : gross - fee, 2)}</span>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={applyReserve} onChange={(e) => setApplyReserve(e.target.checked)} className="accent-[var(--regime)] h-4 w-4" />
          <span>{d.execute.applyReserve((delta >= 0 ? '+' : '') + fmtUsd(delta, 2))}</span>
        </label>
        {over && (
          <div className="text-xs text-orange-300 flex gap-1.5">
            <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {d.execute.floorWarn(fmtQty(sellable))}
          </div>
        )}
        <button className="btn btn-blood w-full justify-center py-2.5" onClick={submit} disabled={!(q > 0) || !(p > 0)} data-sfx="none">
          {over && warned ? d.execute.breakSeal : d.execute.confirm}
        </button>
      </div>
    </Shell>
  );
}

export interface CollectorProps {
  d: Dict;
  lang: Lang;
  decree: Decree;
  budget: number;
  fgi: number;
  ahr: number;
  mvrv: number;
  alpha: { out: number; dd: number };
  onClose: () => void;
}

/** Collector's Decree Card: canvas-rendered, PNG download, X post. */
export function DecreeModal({ d, lang, decree, budget, fgi, ahr, mvrv, alpha, onClose }: CollectorProps) {
  const [layout, setLayout] = useState<CardLayout>('poster');
  const [busy, setBusy] = useState(true);
  const [copied, setCopied] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const accent = REGIME_COLOR[decree.regime];
  const text = decreeText(lang, decree, budget);
  const date = new Date().toISOString().slice(0, 10);
  const r = d.regimes[decree.regime];
  const tk = tarotOf(decree.regime);
  const pct = (x: number) => (x >= 0 ? '+' : '') + (x * 100).toFixed(1) + '%';
  const alphaText = d.card.alpha(pct(alpha.out), pct(alpha.dd));
  const serial = `BM-${date.replace(/-/g, '')}-${serialOf(`${date}|BTC|${decree.regime}|${decree.price.toFixed(0)}`)}`;
  const priceText = fmtUsd(decree.price, 0);

  const tarotSvg = useMemo(() => renderToStaticMarkup(<TarotSvg tarot={tk} d={d} accent={accent} ariaHidden />), [tk, d, accent]);

  useEffect(() => play('seal'), []);

  useEffect(() => {
    if (!canvas.current) return;
    let live = true;
    setBusy(true);
    void renderCard(canvas.current, {
      layout,
      zh: lang === 'zh',
      accent,
      title: d.title.toUpperCase(),
      regimeName: lang === 'zh' ? r.name : r.name.toUpperCase(),
      regimeTag: r.tag,
      omen: r.omen,
      tarotSvg,
      tarotLabel: `${d.tarot[tk].num} · ${d.tarot[tk].name}`,
      pills: [
        { label: `BTC ${d.card.price}`, value: priceText },
        { label: 'AHR999', value: ahr.toFixed(3) },
        { label: 'MVRV', value: mvrv.toFixed(3) },
        { label: 'FGI', value: String(fgi) },
      ],
      actionLabel: d.card.action,
      action: text.headline,
      alphaLabel: d.card.alphaLabel,
      alpha: alphaText,
      date,
      serialLabel: d.card.serial,
      serial,
      footer: 'Blood Moon DCA · Kiroween 2026 · CoinMetrics · 9992100.xyz · Binance · Alternative.me',
    }).finally(() => live && setBusy(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, lang, tarotSvg, decree, ahr, mvrv, fgi, alphaText]);

  const post = d.card.tweet({
    regime: r.name,
    price: priceText,
    ahr: ahr.toFixed(3),
    mvrv: mvrv.toFixed(3),
    fgi,
    action: text.headline,
    alpha: alphaText,
  });

  function download() {
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `blood-moon-decree-BTC-${date}-${layout}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      play('coin');
    }, 'image/png');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(post);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <Shell onClose={onClose} accent={accent} wide closeLabel={d.a11y.close}>
      <div className="flex flex-col items-center gap-1.5 mb-3">
        <SealSlam size={52} />
        <h3 className="font-deco text-xl tracking-[0.15em] metal-gold">{d.card.title}</h3>
        <div className="num text-xs text-ash">
          {date} · {d.card.serial} {serial}
        </div>
      </div>

      <div className="flex justify-center mb-2">
        <div className="inline-flex rounded border border-gold/30 bg-black/40 p-0.5">
          {(['poster', 'battle'] as CardLayout[]).map((l) => (
            <button
              key={l}
              onClick={() => setLayout(l)}
              data-sfx="harp"
              className={`px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5 ${layout === l ? 'bg-bone/12 text-bone' : 'text-ash hover:text-bone'}`}
            >
              <LayoutTemplate className="h-3.5 w-3.5" /> {l === 'poster' ? d.card.poster : d.card.battle}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex justify-center">
        <canvas
          ref={canvas}
          className={`block max-h-[54vh] max-w-full w-auto mx-auto object-contain rounded shadow-[0_0_40px_-10px_var(--regime)] border border-gold/30 transition-opacity duration-300 ${busy ? 'opacity-40' : 'opacity-100'}`}
          style={{ width: 'auto', height: layout === 'poster' ? '54vh' : 'min(54vh, calc((min(100vw, 1024px) - 90px) * 0.5625))' }}
        />
        {busy && <div className="absolute inset-0 flex items-center justify-center text-sm text-ash">{d.card.rendering}</div>}
      </div>

      <div className="flex flex-wrap justify-center gap-2 mt-3">
        <button className="btn btn-blood" onClick={download} disabled={busy} data-sfx="none">
          <Download className="h-4 w-4" /> {d.card.download}
        </button>
        <button className="btn" onClick={copy}>
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          {copied ? d.card.copied : d.card.copyPost}
        </button>
        <a className="btn" href={`https://x.com/intent/tweet?text=${encodeURIComponent(post)}`} target="_blank" rel="noopener noreferrer" onClick={() => play('tick')}>
          <Share2 className="h-4 w-4" /> {d.card.share}
        </a>
        <button className="btn" onClick={onClose}>
          {d.modal.close}
        </button>
      </div>
    </Shell>
  );
}
