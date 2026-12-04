// Collector's Decree Card: drawn with the native Canvas 2D API, exported as a real PNG.
// No libraries. The tarot art is our own SVG, rasterized via an <img> data URL.

import { wrapTokens } from './textwrap';

export type CardLayout = 'poster' | 'battle';

export interface CardData {
  layout: CardLayout;
  zh: boolean;
  accent: string; // regime hex
  title: string;
  regimeName: string;
  regimeTag: string;
  omen: string;
  tarotSvg: string; // standalone SVG markup
  tarotLabel: string;
  pills: { label: string; value: string }[];
  actionLabel: string;
  action: string;
  alphaLabel: string;
  alpha: string;
  date: string;
  serialLabel: string;
  serial: string;
  footer: string;
}

export const CARD_SIZE: Record<CardLayout, [number, number]> = {
  poster: [1650, 2200],
  battle: [2400, 1350],
};

const GOLD_STOPS: [number, string][] = [
  [0, '#fff6d6'],
  [0.25, '#f6e3a8'],
  [0.5, '#c9a24b'],
  [0.75, '#8a6a24'],
  [1, '#e9d9a6'],
];

const CORNER_PATHS = [
  'M2 30 V6 Q2 2 6 2 H30',
  'M6 24 V10 Q6 6 10 6 H24',
  'M10 10 C 18 10 20 18 14 20 C 10 21 9 16 13 15.5',
  'M30 2 C 34 6 38 4 40 2',
  'M2 30 C 6 34 4 38 2 40',
];
const CRESCENT = 'M22 14 a6 6 0 1 0 6 8 a4.6 4.6 0 1 1 -6 -8 z';
const SEAL =
  'M20 1.5 C 25 2 27 4 31 4.5 C 35 6 36 10 37.5 13 C 39 17 38 21 38.5 24 C 37 29 34 32 31 35 C 27 38 23 38.5 20 38.5 C 15 38 12 37 9 35 C 5 32 3 28 2 24 C 1.5 19 2 15 3.5 11 C 6 6 9 4 13 2.5 C 15.5 1.7 18 1.6 20 1.5 Z';
const SEAL_MOON = 'M17 12 a8 8 0 1 0 9 12 a6.2 6.2 0 1 1 -9 -12 z';

/** Short, stable serial for a decree. */
export function serialOf(parts: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < parts.length; i++) {
    h ^= parts.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function goldGrad(ctx: CanvasRenderingContext2D, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of GOLD_STOPS) g.addColorStop(o, c);
  return g;
}

function mix(hex: string, other: string, f: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex);
  const b = p(other);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join('');
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  return wrapTokens(text, maxW, (s) => ctx.measureText(s).width, maxLines);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = bad;
    img.src = src;
  });
}

async function fontsReady(zh: boolean) {
  const want = ['800 80px Cinzel', '600 40px "JetBrains Mono"', 'italic 500 40px "Cormorant Garamond"'];
  if (zh) want.push('80px "ZCOOL XiaoWei"', '900 80px "Noto Serif SC"');
  try {
    await Promise.race([Promise.all(want.map((f) => document.fonts.load(f, zh ? '血月炼金' : 'BLOOD'))), new Promise((r) => setTimeout(r, 2500))]);
  } catch {
    /* draw with fallbacks */
  }
}

function drawCorner(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, sx: number, sy: number, accent: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * sx, s * sy);
  ctx.strokeStyle = '#c9a24b';
  ctx.lineCap = 'round';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 6;
  CORNER_PATHS.forEach((d, i) => {
    ctx.lineWidth = i === 0 ? 1.4 : 0.9;
    ctx.stroke(new Path2D(d));
  });
  ctx.fillStyle = accent;
  ctx.fill(new Path2D(CRESCENT));
  ctx.fillStyle = '#f6e3a8';
  ctx.fill(new Path2D('M6.8 6.8 l1.2 -4 l1.2 4 l4 1.2 l-4 1.2 l-1.2 4 l-1.2 -4 l-4 -1.2 z'));
  ctx.restore();
}

function drawSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // arcane ripples
  for (const [k, a] of [
    [1.55, 0.25],
    [1.3, 0.4],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(251,113,133,${a})`;
    ctx.lineWidth = r * 0.04;
    ctx.stroke();
  }
  ctx.save();
  const s = r / 19;
  ctx.translate(cx - 20 * s, cy - 20 * s);
  ctx.scale(s, s);
  const g = ctx.createRadialGradient(16, 14, 2, 20, 20, 22);
  g.addColorStop(0, '#fb7185');
  g.addColorStop(0.5, '#be123c');
  g.addColorStop(1, '#4c0519');
  ctx.shadowColor = 'rgba(225,29,72,0.9)';
  ctx.shadowBlur = 30 / s;
  ctx.fillStyle = g;
  ctx.fill(new Path2D(SEAL));
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(76,5,25,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(20, 20, 12.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(253,164,175,0.5)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(20, 20, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(76,5,25,0.9)';
  ctx.fill(new Path2D(SEAL_MOON));
  ctx.fillStyle = 'rgba(254,205,211,0.85)';
  ctx.fill(new Path2D('M26 13 l0.8 -2.4 l0.8 2.4 l2.4 0.8 l-2.4 0.8 l-0.8 2.4 l-0.8 -2.4 l-2.4 -0.8 z'));
  ctx.restore();
}

export async function renderCard(canvas: HTMLCanvasElement, c: CardData): Promise<void> {
  const [W, H] = CARD_SIZE[c.layout];
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  await fontsReady(c.zh);
  const tarot = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.tarotSvg)).catch(() => null);

  const disp = c.zh ? '"ZCOOL XiaoWei", "Noto Serif SC", serif' : 'Cinzel, Georgia, serif';
  const dispW = c.zh ? '' : '800 ';
  const poem = c.zh ? '"Noto Serif SC", serif' : '"Cormorant Garamond", Georgia, serif';
  const mono = '"JetBrains Mono", Consolas, monospace';
  const U = c.layout === 'poster' ? W / 1650 : H / 1350; // unit scale

  // ---- background ----
  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.18, 0, W * 0.5, H * 0.18, Math.max(W, H) * 0.75);
  glow.addColorStop(0, mix(c.accent, '#09090d', 0.55));
  glow.addColorStop(0.5, '#120e18');
  glow.addColorStop(1, '#050407');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const r = rng(7);
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = `rgba(230,210,160,${0.015 + r() * 0.04})`;
    ctx.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(243,240,230,${0.2 + r() * 0.6})`;
    ctx.beginPath();
    ctx.arc(r() * W, r() * H, 0.6 + r() * 2.2 * U, 0, Math.PI * 2);
    ctx.fill();
  }
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // ---- ornate double gilded border ----
  const b1 = 28 * U;
  const b2 = 52 * U;
  ctx.lineWidth = 7 * U;
  ctx.strokeStyle = goldGrad(ctx, 0, H);
  ctx.strokeRect(b1, b1, W - 2 * b1, H - 2 * b1);
  ctx.lineWidth = 2.5 * U;
  ctx.strokeRect(b2, b2, W - 2 * b2, H - 2 * b2);
  ctx.save();
  ctx.strokeStyle = c.accent;
  ctx.globalAlpha = 0.75;
  ctx.shadowColor = c.accent;
  ctx.shadowBlur = 18 * U;
  ctx.lineWidth = 2 * U;
  ctx.strokeRect(b2 + 9 * U, b2 + 9 * U, W - 2 * (b2 + 9 * U), H - 2 * (b2 + 9 * U));
  ctx.restore();
  const cs = 4.2 * U;
  const ci = b1 + 6 * U;
  drawCorner(ctx, ci, ci, cs, 1, 1, c.accent);
  drawCorner(ctx, W - ci, ci, cs, -1, 1, c.accent);
  drawCorner(ctx, ci, H - ci, cs, 1, -1, c.accent);
  drawCorner(ctx, W - ci, H - ci, cs, -1, -1, c.accent);

  const metalText = (text: string, x: number, y: number, size: number, align: CanvasTextAlign, regime: boolean, maxW?: number) => {
    ctx.save();
    ctx.font = `${dispW}${size}px ${disp}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    let s = size;
    if (maxW) {
      while (ctx.measureText(text).width > maxW && s > 20) {
        s -= 4;
        ctx.font = `${dispW}${s}px ${disp}`;
      }
    }
    const g = ctx.createLinearGradient(0, y - s, 0, y + s * 0.15);
    if (regime) {
      g.addColorStop(0, '#fff3e6');
      g.addColorStop(0.3, mix(c.accent, '#fff3e6', 0.55));
      g.addColorStop(0.6, c.accent);
      g.addColorStop(0.85, mix(c.accent, '#000000', 0.45));
      g.addColorStop(1, mix(c.accent, '#ffffff', 0.3));
    } else for (const [o, col] of GOLD_STOPS) g.addColorStop(o, col);
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowOffsetY = 4 * U;
    ctx.shadowBlur = 4 * U;
    ctx.fillStyle = g;
    ctx.fillText(text, x, y);
    ctx.shadowColor = regime ? c.accent : 'rgba(201,162,75,0.6)';
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 36 * U;
    ctx.globalAlpha = 0.55;
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  const plain = (text: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  };

  const drawTarot = (x: number, y: number, w: number) => {
    const h = (w * 340) / 200;
    ctx.save();
    ctx.shadowColor = c.accent;
    ctx.shadowBlur = 80 * U;
    ctx.fillStyle = mix(c.accent, '#000000', 0.6);
    roundRect(ctx, x, y, w, h, 24 * U);
    ctx.fill();
    ctx.restore();
    if (tarot) ctx.drawImage(tarot, x, y, w, h);
    return h;
  };

  const drawPills = (x: number, y: number, w: number, h: number) => {
    const n = c.pills.length;
    const gap = 26 * U;
    const pw = (w - gap * (n - 1)) / n;
    c.pills.forEach((p, i) => {
      const px = x + i * (pw + gap);
      ctx.save();
      roundRect(ctx, px, y, pw, h, h / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fill();
      ctx.lineWidth = 2.5 * U;
      ctx.strokeStyle = 'rgba(201,162,75,0.75)';
      ctx.stroke();
      ctx.restore();
      plain(p.label, px + pw / 2, y + h * 0.38, `600 ${22 * U}px ${c.zh ? poem : 'Cinzel, serif'}`, '#c9a24b', 'center');
      ctx.save();
      ctx.font = `600 ${40 * U}px ${mono}`;
      let fs = 40 * U;
      while (ctx.measureText(p.value).width > pw - 30 * U && fs > 18) {
        fs -= 2;
        ctx.font = `600 ${fs}px ${mono}`;
      }
      ctx.fillStyle = '#f3f0e6';
      ctx.textAlign = 'center';
      ctx.fillText(p.value, px + pw / 2, y + h * 0.8);
      ctx.restore();
    });
  };

  const drawAction = (x: number, y: number, w: number, lines: number, size: number) => {
    plain(`✦ ${c.actionLabel.toUpperCase()} ✦`, x, y, `700 ${24 * U}px ${c.zh ? disp : 'Cinzel, serif'}`, '#c9a24b');
    ctx.font = `500 ${size}px ${c.zh ? '"Noto Serif SC", serif' : 'Inter, sans-serif'}`;
    const ls = wrap(ctx, c.action, w, lines);
    ctx.fillStyle = '#f3f0e6';
    ctx.textAlign = 'left';
    ls.forEach((l, i) => ctx.fillText(l, x, y + (i + 1) * size * 1.35 + 8 * U));
    return ls.length * size * 1.35 + 8 * U;
  };

  const drawAlpha = (x: number, y: number, w: number, h: number) => {
    ctx.save();
    roundRect(ctx, x, y, w, h, 14 * U);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#9f1239');
    g.addColorStop(1, '#3b0a17');
    ctx.fillStyle = g;
    ctx.shadowColor = '#e11d48';
    ctx.shadowBlur = 30 * U;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#f6e3a8';
    ctx.lineWidth = 2 * U;
    ctx.stroke();
    ctx.restore();
    plain(c.alphaLabel.toUpperCase(), x + 28 * U, y + h * 0.36, `700 ${20 * U}px ${c.zh ? disp : 'Cinzel, serif'}`, '#fecdd3');
    ctx.save();
    ctx.font = `600 ${36 * U}px ${mono}`;
    let fs = 36 * U;
    while (ctx.measureText(c.alpha).width > w - 56 * U && fs > 16) {
      fs -= 2;
      ctx.font = `600 ${fs}px ${mono}`;
    }
    ctx.fillStyle = '#fff1f2';
    ctx.fillText(c.alpha, x + 28 * U, y + h * 0.78);
    ctx.restore();
  };

  const drawFooter = (x: number, y: number) => {
    plain(`${c.date}   ·   ${c.serialLabel} ${c.serial}`, x, y, `600 ${26 * U}px ${mono}`, '#e9d9a6');
    plain(c.footer, x, y + 40 * U, `500 ${20 * U}px ${c.zh ? poem : 'Inter, sans-serif'}`, '#9a95a8');
  };

  if (c.layout === 'poster') {
    const pad = 130 * U;
    metalText(c.title, W / 2, 175 * U, 70 * U, 'center', false, W - 2 * pad);
    const tw = 600 * U;
    const th = drawTarot((W - tw) / 2, 225 * U, tw);
    let y = 225 * U + th + 140 * U;
    metalText(c.regimeName, W / 2, y, 120 * U, 'center', true, W - 2 * pad);
    y += 62 * U;
    plain(`${c.regimeTag.toUpperCase()}  ·  ${c.tarotLabel}`, W / 2, y, `700 ${28 * U}px ${c.zh ? disp : 'Cinzel, serif'}`, c.accent, 'center');
    y += 50 * U;
    plain(c.omen, W / 2, y, `italic 500 ${36 * U}px ${poem}`, '#c9c4d4', 'center');
    y += 50 * U;
    drawPills(pad, y, W - 2 * pad, 112 * U);
    y += 112 * U + 70 * U;
    const used = drawAction(pad, y, W - 2 * pad - 340 * U, 2, 40 * U);
    y += used + 40 * U;
    drawAlpha(pad, y, 900 * U, 110 * U);
    drawFooter(pad + 32 * U, H - 152 * U);
    drawSeal(ctx, W - 270 * U, H - 270 * U, 120 * U);
  } else {
    const pad = 120 * U;
    const th = H - 2 * pad;
    const tw = (th * 200) / 340;
    drawTarot(pad, pad, tw);
    const x0 = pad + tw + 90 * U;
    const w = W - x0 - pad;
    metalText(c.title, x0, 200 * U, 56 * U, 'left', false, w);
    metalText(c.regimeName, x0, 360 * U, 140 * U, 'left', true, w - 200 * U);
    plain(`${c.regimeTag.toUpperCase()}  ·  ${c.tarotLabel}`, x0, 425 * U, `700 ${30 * U}px ${c.zh ? disp : 'Cinzel, serif'}`, c.accent);
    plain(c.omen, x0, 485 * U, `italic 500 ${38 * U}px ${poem}`, '#c9c4d4');
    drawPills(x0, 540 * U, w, 120 * U);
    const used = drawAction(x0, 735 * U, w - 260 * U, 2, 40 * U);
    drawAlpha(x0, 735 * U + used + 40 * U, 1000 * U, 112 * U);
    drawFooter(x0, H - 140 * U);
    drawSeal(ctx, W - 250 * U, H - 260 * U, 125 * U);
  }
}
