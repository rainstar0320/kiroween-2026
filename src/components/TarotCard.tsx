import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { Regime } from '../engine/strategy';
import { tarotOf, type Dict, type TarotKey } from '../i18n';
import { charWidth, wrapTokens } from '../textwrap';

const STARS = Array.from({ length: 26 }, (_, i) => {
  const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const y = (Math.sin(i * 78.233) * 12345.678) % 1;
  return { x: 22 + Math.abs(x) * 156, y: 50 + Math.abs(y) * 170, r: 0.4 + (i % 3) * 0.35 };
});

function Stars({ fill = '#F3F0E6' }: { fill?: string }) {
  return (
    <g>
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={fill} opacity={0.35 + (i % 4) * 0.15} />
      ))}
    </g>
  );
}

function Chalice({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) ${flip ? 'scale(-1 1)' : ''}`}>
      <path d="M-14 0 Q-14 16 0 18 Q14 16 14 0 Z" fill="#8A6A24" stroke="#F6E3A8" strokeWidth="0.8" />
      <ellipse cx="0" cy="0" rx="14" ry="3" fill="#7f1d1d" stroke="#F6E3A8" strokeWidth="0.6" />
      <rect x="-1.6" y="18" width="3.2" height="10" fill="#C9A24B" />
      <path d="M-9 30 Q0 25 9 30 Z" fill="#C9A24B" />
      <circle cx="0" cy="10" r="2" fill="#E11D48" />
    </g>
  );
}

function BloodMoonArt() {
  return (
    <g>
      <Stars />
      <circle cx="100" cy="118" r="52" fill="none" stroke="#E11D48" strokeOpacity="0.35" strokeWidth="10" className="glow-pulse" />
      <circle cx="100" cy="118" r="42" fill="#9f1239" />
      <circle cx="100" cy="118" r="42" fill="url(#tarotBloodGrad)" />
      <circle cx="112" cy="110" r="38" fill="#0b0508" opacity="0.35" />
      {/* drips */}
      {[82, 96, 110, 120].map((x, i) => (
        <path key={x} d={`M${x} 156 q2.5 6 0 10 q-2.5 -4 0 -10 z`} fill="#E11D48" className="drip" style={{ animationDelay: `${i * 0.8}s`, transformBox: 'fill-box' }} />
      ))}
      {/* crescent runes */}
      <path d="M38 112 a10 10 0 1 0 8 16 a8 8 0 1 1 -8 -16 z" fill="#F6E3A8" opacity="0.8" />
      <path d="M162 112 a10 10 0 1 1 -8 16 a8 8 0 1 0 8 -16 z" fill="#F6E3A8" opacity="0.8" />
      <text x="40" y="150" fontSize="9" fill="#F6E3A8" textAnchor="middle" className="glyph">☽</text>
      <text x="160" y="150" fontSize="9" fill="#F6E3A8" textAnchor="middle" className="glyph">☾</text>
      <Chalice x={62} y={192} />
      <Chalice x={138} y={192} flip />
      {/* aura from chalices */}
      <path d="M62 190 Q80 160 100 168 Q120 160 138 190" fill="none" stroke="#E11D48" strokeOpacity="0.55" strokeWidth="1.2" className="pour" />
    </g>
  );
}

function TemperanceArt() {
  return (
    <g>
      <Stars fill="#C4B5FD" />
      <path d="M100 52 a16 16 0 1 0 14 24 a12 12 0 1 1 -14 -24 z" fill="#E9D9A6" />
      {/* starlight pouring */}
      <path d="M40 70 Q70 80 96 108" fill="none" stroke="#C4B5FD" strokeWidth="2" className="pour" />
      <path d="M160 70 Q130 80 104 108" fill="none" stroke="#F6E3A8" strokeWidth="2" className="pour" />
      <path d="M30 62 l12 -4 l-2 12 z" fill="#8A6A24" stroke="#F6E3A8" strokeWidth="0.6" />
      <path d="M170 62 l-12 -4 l2 12 z" fill="#8A6A24" stroke="#F6E3A8" strokeWidth="0.6" />
      {/* hourglass */}
      <rect x="66" y="100" width="68" height="6" rx="2" fill="#C9A24B" />
      <rect x="66" y="198" width="68" height="6" rx="2" fill="#C9A24B" />
      <rect x="70" y="106" width="3" height="92" fill="#8A6A24" />
      <rect x="127" y="106" width="3" height="92" fill="#8A6A24" />
      <path d="M76 106 L124 106 Q124 140 102 152 L98 152 Q76 140 76 106 Z" fill="#8B5CF6" fillOpacity="0.18" stroke="#E9D9A6" strokeWidth="1" />
      <path d="M98 152 L102 152 Q124 164 124 198 L76 198 Q76 164 98 152 Z" fill="#8B5CF6" fillOpacity="0.18" stroke="#E9D9A6" strokeWidth="1" />
      <path d="M84 116 L116 116 Q114 136 100 146 Q86 136 84 116 Z" fill="#E9D9A6" opacity="0.8" />
      <path d="M80 196 Q100 172 120 196 Z" fill="#E9D9A6" opacity="0.85" />
      <line x1="100" y1="148" x2="100" y2="190" stroke="#F6E3A8" strokeWidth="1.2" className="pour" />
      <text x="100" y="228" fontSize="12" fill="#C4B5FD" textAnchor="middle" className="glyph">🜄 ☿ 🜂</text>
    </g>
  );
}

function HermitArt() {
  return (
    <g>
      <Stars fill="#CBD5E1" />
      {/* sealed obsidian vault */}
      <circle cx="132" cy="112" r="34" fill="#0b0a10" stroke="#64748B" strokeWidth="2" />
      <circle cx="132" cy="112" r="26" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={132} y1={112} x2={132 + 24 * Math.cos(a)} y2={112 + 24 * Math.sin(a)} stroke="#64748B" strokeWidth="1.4" />;
      })}
      <circle cx="132" cy="112" r="6" fill="#94A3B8" />
      {/* hooded hermit */}
      <path d="M70 92 Q58 96 54 120 L44 214 L106 214 L96 120 Q92 96 82 92 Q76 88 70 92 Z" fill="#14121b" stroke="#94A3B8" strokeWidth="0.8" />
      <path d="M66 100 Q76 94 86 100 Q84 116 76 118 Q68 116 66 100 Z" fill="#050407" />
      {/* staff */}
      <line x1="40" y1="96" x2="36" y2="216" stroke="#8A6A24" strokeWidth="2.4" />
      {/* lantern */}
      <line x1="104" y1="140" x2="108" y2="152" stroke="#C9A24B" strokeWidth="1" />
      <circle cx="110" cy="166" r="22" fill="#F59E0B" opacity="0.15" className="flame-glow" />
      <path d="M102 152 h16 l-2 24 h-12 z" fill="#1c1917" stroke="#C9A24B" strokeWidth="1" />
      <path d="M110 156 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z" fill="#FDE68A" className="flame" />
      {/* silver mist */}
      {[200, 212, 224].map((y, i) => (
        <path key={y} d={`M20 ${y} Q60 ${y - 8} 100 ${y} T180 ${y}`} fill="none" stroke="#CBD5E1" strokeOpacity={0.35 - i * 0.08} strokeWidth="5" className="pour" />
      ))}
    </g>
  );
}

function DevilArt() {
  return (
    <g>
      <Stars fill="#FDBA74" />
      {/* shattered crown */}
      <path d="M68 70 L76 46 L88 62 L100 40 L112 62 L124 46 L132 70 Z" fill="#C9A24B" stroke="#F6E3A8" strokeWidth="0.8" />
      <path d="M100 40 L97 52 L103 58 L98 70" fill="none" stroke="#09090D" strokeWidth="1.6" />
      <path d="M128 66 l10 6 l-4 8" fill="none" stroke="#C9A24B" strokeWidth="2" />
      <circle cx="100" cy="64" r="2.4" fill="#E11D48" />
      {/* skull-flame sigil */}
      <path d="M100 82 C 112 94 116 102 108 112 C 112 100 104 96 100 90 C 96 96 88 100 92 112 C 84 102 88 94 100 82 Z" fill="#F97316" className="flame" style={{ transformBox: 'fill-box' }} />
      <path d="M82 128 Q82 108 100 108 Q118 108 118 128 Q118 138 110 140 L110 148 L90 148 L90 140 Q82 138 82 128 Z" fill="#E7E0CF" />
      <circle cx="92" cy="127" r="5" fill="#09090D" />
      <circle cx="108" cy="127" r="5" fill="#09090D" />
      <circle cx="92" cy="127" r="1.6" fill="#F97316" className="glow-pulse" />
      <circle cx="108" cy="127" r="1.6" fill="#F97316" className="glow-pulse" />
      <path d="M98 134 L100 138 L102 134 Z" fill="#09090D" />
      {[93, 98, 103, 108].map((x) => (
        <line key={x} x1={x - 1} y1={142} x2={x - 1} y2={148} stroke="#09090D" strokeWidth="0.8" />
      ))}
      {/* locked buy altar */}
      <rect x="58" y="176" width="84" height="40" rx="2" fill="#1c1917" stroke="#C9A24B" strokeWidth="1" />
      <text x="100" y="200" textAnchor="middle" fontSize="10" fill="#9A95A8" fontFamily="Cinzel, serif" letterSpacing="3">BUY</text>
      {/* chains crossing */}
      <g fill="none" strokeWidth="2.6">
        {Array.from({ length: 10 }).map((_, i) => {
          const x = 30 + i * 15;
          const y = 160 + i * 7;
          return <ellipse key={'a' + i} cx={x} cy={y} rx="7" ry="3.5" transform={`rotate(25 ${x} ${y})`} stroke={i % 2 ? '#FDBA74' : '#B45309'} />;
        })}
        {Array.from({ length: 10 }).map((_, i) => {
          const x = 170 - i * 15;
          const y = 160 + i * 7;
          return <ellipse key={'b' + i} cx={x} cy={y} rx="7" ry="3.5" transform={`rotate(-25 ${x} ${y})`} stroke={i % 2 ? '#FDBA74' : '#B45309'} />;
        })}
      </g>
      <g transform="translate(100 196)">
        <path d="M-7 -4 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
        <rect x="-10" y="-4" width="20" height="15" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="0.8" />
        <circle cx="0" cy="3" r="2" fill="#09090D" />
      </g>
    </g>
  );
}

const ART: Record<TarotKey, () => ReactNode> = {
  BLOOD_MOON: BloodMoonArt,
  TEMPERANCE: TemperanceArt,
  HERMIT: HermitArt,
  DEVIL: DevilArt,
};

/** Split a motto into ≤ 3 short lines (by words for EN, by characters for 中文). */
function wrapMotto(s: string): string[] {
  return wrapTokens(s, 30, charWidth, 3);
}

/**
 * The card face as a standalone SVG. `accent` is a hex color for export,
 * or 'var(--regime)' on screen so it morphs with the page.
 */
export function TarotSvg({ tarot, d, accent = 'var(--regime)', className, ariaHidden }: { tarot: TarotKey; d: Dict; accent?: string; className?: string; ariaHidden?: boolean }) {
  const info = d.tarot[tarot];
  const Art = ART[tarot];
  const motto = wrapMotto(info.motto);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 340"
      width="200"
      height="340"
      className={className}
      role={ariaHidden ? undefined : 'img'}
      aria-hidden={ariaHidden}
      aria-label={ariaHidden ? undefined : `${info.num} · ${info.name}`}
    >
      <defs>
        <linearGradient id="tarotGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6E3A8" />
          <stop offset="45%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#6b511b" />
        </linearGradient>
        <radialGradient id="tarotBg" cx="50%" cy="38%" r="75%">
          <stop offset="0%" style={{ stopColor: accent }} stopOpacity="0.4" />
          <stop offset="60%" stopColor="#120e18" />
          <stop offset="100%" stopColor="#07060a" />
        </radialGradient>
        <radialGradient id="tarotBloodGrad" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#be123c" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#4c0519" stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="198" height="338" rx="10" fill="url(#tarotBg)" stroke="url(#tarotGold)" strokeWidth="2" />
      <rect x="8" y="8" width="184" height="324" rx="6" fill="none" stroke="url(#tarotGold)" strokeWidth="0.8" />
      <rect x="11" y="11" width="178" height="318" rx="5" fill="none" style={{ stroke: accent }} strokeOpacity="0.6" strokeWidth="0.7" />
      {[
        [16, 16],
        [184, 16],
        [16, 324],
        [184, 324],
      ].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x} ${y - 5} l1.4 3.6 l3.6 1.4 l-3.6 1.4 l-1.4 3.6 l-1.4 -3.6 l-3.6 -1.4 l3.6 -1.4 z`} fill="#F6E3A8" />
      ))}
      <text x="100" y="34" textAnchor="middle" fontSize="17" fill="url(#tarotGold)" fontFamily="Cinzel, Georgia, serif" fontWeight="800" letterSpacing="2">
        {info.num}
      </text>
      <line x1="60" y1="42" x2="140" y2="42" stroke="url(#tarotGold)" strokeWidth="0.6" />
      <Art />
      <path d="M18 258 H182 L174 270 L182 282 H18 L26 270 Z" fill="#0b090f" stroke="url(#tarotGold)" strokeWidth="1" />
      <text x="100" y="275" textAnchor="middle" fontSize="12.5" fill="#F6E3A8" fontFamily="Cinzel, 'ZCOOL XiaoWei', 'Noto Serif SC', serif" fontWeight="800" letterSpacing="1.5">
        {info.name.toUpperCase()}
      </text>
      {motto.map((l, i) => (
        <text key={i} x="100" y={298 + i * 11} textAnchor="middle" fontSize="9" fill="#C9C4D4" fontStyle="italic" fontFamily="'Cormorant Garamond', 'Noto Serif SC', Georgia, serif">
          {l}
        </text>
      ))}
    </svg>
  );
}

/** Live tarot: 3D flip on regime change, levitation, holographic foil and sheen on hover. */
export default function TarotCard({ regime, d }: { regime: Regime; d: Dict }) {
  const key = tarotOf(regime);
  const [shown, setShown] = useState(key);
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (key === shown) return;
    setPhase('out');
    const a = window.setTimeout(() => {
      setShown(key);
      setPhase('in');
    }, 260);
    const b = window.setTimeout(() => setPhase('idle'), 700);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [key, shown]);

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width;
    const py = (e.clientY - b.top) / b.height;
    el.style.transform = `perspective(800px) rotateY(${(px - 0.5) * 16}deg) rotateX(${(0.5 - py) * 16}deg)`;
    el.style.setProperty('--fx', `${px * 100}%`);
    el.style.setProperty('--fy', `${py * 100}%`);
  }
  function onLeave() {
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <div className="levitate w-full">
      <div className={phase === 'out' ? 'flip-out' : phase === 'in' ? 'flip-in' : ''}>
        <div ref={ref} className="tarot w-full" onMouseMove={onMove} onMouseLeave={onLeave}>
          <TarotSvg tarot={shown} d={d} className="w-full h-auto rounded-[10px] block" />
          <div className="tarot-foil" />
          <div className="tarot-sheen" />
        </div>
      </div>
    </div>
  );
}
