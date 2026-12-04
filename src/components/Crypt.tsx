import { memo, useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Trash2, Plus, Skull, Link2 } from 'lucide-react';
import { ASSET, FEE_RATE, sellableQty, snapLot, type Regime } from '../engine/strategy';
import { fromCsv, position, toCsv, uid, type Side, type Trade } from '../engine/portfolio';
import { fmtQty, fmtUsd, type Dict } from '../i18n';
import { SealModal } from './Modals';
import GrimoireCard from './GrimoireCard';
import { play } from '../audio';
import VaultViz from './VaultViz';

interface Props {
  d: Dict;
  price: number;
  regime: Regime;
  trades: Trade[];
  setTrades: (t: Trade[]) => void;
  onResetDemo: () => void;
  floor: number;
  reserve: number;
}

const today = () => new Date().toISOString().slice(0, 10);

export default memo(Crypt);

function Crypt({ d, price, regime, trades, setTrades, onResetDemo, floor, reserve }: Props) {
  const pos = position(trades);
  const sellable = sellableQty(pos.holdings, pos.peak, floor);
  const value = pos.holdings * price;
  const pnl = value - pos.invested;

  const [side, setSide] = useState<Side>('BUY');
  const [date, setDate] = useState(today());
  const [qty, setQty] = useState('');
  const [px, setPx] = useState('');
  const [pending, setPending] = useState<{ trade: Trade; body: string } | null>(null);
  const [note, setNote] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const chained = regime === 'FOMO_CURSE';

  function commit(t: Trade) {
    setTrades([...trades, t]);
    play('coin');
    setQty('');
    setPending(null);
  }

  function submit() {
    const q = snapLot(Number(qty));
    const p = Number(px || price);
    if (!(q > 0) || !(p > 0)) return;
    const t: Trade = { id: uid(), date, asset: ASSET, side, qty: q, price: p, fee: +(q * p * FEE_RATE).toFixed(2) };
    if (side === 'SELL' && q > sellable + 1e-12) {
      setPending({ trade: t, body: d.seal.body(fmtQty(q), fmtQty(sellable), Math.round(floor * 100)) });
      return;
    }
    if (side === 'BUY' && chained) {
      setPending({ trade: t, body: d.crypt.chainedBuy });
      return;
    }
    commit(t);
  }

  function exportCsv() {
    const blob = new Blob([toCsv(trades)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `blood-moon-crypt-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importCsv(f: File) {
    const list = fromCsv(await f.text());
    setTrades([...trades, ...list]);
    setNote(d.crypt.imported(list.length));
    setTimeout(() => setNote(''), 3000);
  }

  const rows = [...trades].sort((a, b) => b.date.localeCompare(a.date));
  const stats: [string, string, string?][] = [
    [d.crypt.holdings, `${fmtQty(pos.holdings)}`],
    [d.crypt.peak, fmtQty(pos.peak)],
    [d.crypt.floor, fmtQty(pos.peak * floor), 'text-spectral'],
    [d.crypt.sellable, fmtQty(sellable)],
    [d.crypt.avgCost, fmtUsd(pos.avgCost, 0)],
    [d.crypt.value, fmtUsd(value)],
    [d.crypt.pnl, (pnl >= 0 ? '+' : '') + fmtUsd(pnl), pnl >= 0 ? 'text-emerald-400' : 'text-blood'],
  ];
  const floorPct = pos.holdings > 0 ? Math.min(100, ((pos.peak * floor) / pos.holdings) * 100) : 0;

  return (
    <GrimoireCard num={d.sections.crypt.num} title={`${d.sections.crypt.title} · BTC`}>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Skull className="h-4 w-4 text-gold mr-auto" />
        {note && <span className="text-xs text-emerald-400">{note}</span>}
        <button className="btn" onClick={exportCsv}>
          <Download className="h-3.5 w-3.5" /> {d.crypt.exportCsv}
        </button>
        <button className="btn" onClick={() => fileRef.current?.click()}>
          <Upload className="h-3.5 w-3.5" /> {d.crypt.importCsv}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importCsv(f);
            e.target.value = '';
          }}
        />
        <button className="btn" onClick={onResetDemo}>
          <RotateCcw className="h-3.5 w-3.5" /> {d.crypt.resetDemo}
        </button>
        <button className="btn hover:border-blood/60 hover:text-blood" onClick={() => window.confirm(d.crypt.confirmClear) && setTrades([])}>
          <Trash2 className="h-3.5 w-3.5" /> {d.crypt.clear}
        </button>
      </div>

      <VaultViz d={d} avgCost={pos.avgCost} price={price} value={value} pnl={pnl} invested={pos.invested} reserve={reserve} />

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {stats.map(([k, v, tone]) => (
          <div key={k} className="stat">
            <div className="stat-label">{k}</div>
            <div className={`num text-sm ${tone ?? 'text-bone'}`}>{v}</div>
          </div>
        ))}
      </div>

      {/* Sacred floor bar */}
      <div>
        <div className="h-2.5 rounded-full bg-black/40 overflow-hidden flex border border-bone/5">
          <div className="bg-spectral/70 h-full" style={{ width: `${floorPct}%` }} title={d.crypt.floor} />
          <div className="bg-amber/50 h-full flex-1" title={d.crypt.sellable} />
        </div>
        <div className="flex justify-between text-[10px] text-ash mt-1">
          <span>{d.crypt.floorBar(Math.round(floor * 100))}</span>
          <span>{d.crypt.sellable}</span>
        </div>
      </div>

      {/* Trade form */}
      <div className="grid grid-cols-2 sm:grid-cols-[auto_1fr_1fr_1fr_auto] gap-2 items-end">
        <div className="inline-flex rounded-lg border border-bone/15 bg-black/30 p-0.5 col-span-2 sm:col-span-1">
          {(['BUY', 'SELL'] as Side[]).map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                side === s ? (s === 'BUY' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-orange-500/20 text-orange-300') : 'text-ash'
              }`}
            >
              {s === 'BUY' && chained && <Link2 className="h-3 w-3 text-orange-400" />}
              {s === 'BUY' ? d.crypt.buy : d.crypt.sell}
            </button>
          ))}
        </div>
        <label className="block">
          <div className="text-[11px] text-ash mb-1">{d.crypt.date}</div>
          <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block">
          <div className="text-[11px] text-ash mb-1">
            {d.crypt.qty} (BTC)
          </div>
          <input className="field" type="number" min={0} step={0.00001} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0.00" />
        </label>
        <label className="block">
          <div className="text-[11px] text-ash mb-1">{d.crypt.price} (USDT)</div>
          <input className="field" type="number" min={0} value={px} onChange={(e) => setPx(e.target.value)} placeholder={price.toFixed(2)} />
        </label>
        <button className="btn btn-blood justify-center py-2" onClick={submit} data-sfx="none">
          <Plus className="h-4 w-4" /> {d.crypt.add}
        </button>
      </div>

      <div className="overflow-x-auto max-h-72 overflow-y-auto rounded border border-gold/15 bg-black/20">
        {rows.length === 0 ? (
          <p className="text-sm text-ash text-center py-6">{d.crypt.empty}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-crypt text-ash text-[11px] uppercase tracking-wider">
              <tr>
                <th className="text-left font-normal px-3 py-2">{d.crypt.date}</th>
                <th className="text-left font-normal px-3 py-2">{d.crypt.side}</th>
                <th className="text-right font-normal px-3 py-2">{d.crypt.qty}</th>
                <th className="text-right font-normal px-3 py-2">{d.crypt.price}</th>
                <th className="text-right font-normal px-3 py-2">{d.crypt.fee}</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-t border-bone/5 hover:bg-bone/[0.03]">
                  <td className="px-3 py-1.5 num">{t.date}</td>
                  <td className={`px-3 py-1.5 font-semibold text-xs ${t.side === 'BUY' ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {t.side === 'BUY' ? d.crypt.buy : d.crypt.sell}
                  </td>
                  <td className="px-3 py-1.5 num text-right">{fmtQty(t.qty)}</td>
                  <td className="px-3 py-1.5 num text-right">{fmtUsd(t.price, 2)}</td>
                  <td className="px-3 py-1.5 num text-right text-ash">{fmtUsd(t.fee, 2)}</td>
                  <td className="px-3 py-1.5 text-right">
                    <button className="text-ash hover:text-blood" onClick={() => setTrades(trades.filter((x) => x.id !== t.id))} aria-label={d.a11y.delete}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pending && <SealModal d={d} body={pending.body} onConfirm={() => commit(pending.trade)} onCancel={() => setPending(null)} />}
    </div>
    </GrimoireCard>
  );
}
