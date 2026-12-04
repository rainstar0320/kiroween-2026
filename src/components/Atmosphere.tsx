import { useMemo, type CSSProperties } from 'react';

const EMBERS = 32;

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Full-screen living atmosphere: drifting fog layers and regime-colored embers. */
export default function Atmosphere() {
  const embers = useMemo(
    () =>
      Array.from({ length: EMBERS }, (_, i) => ({
        left: rand(i + 1) * 100,
        size: 2.5 + rand(i + 50) * 4.5,
        dur: 9 + rand(i + 100) * 12,
        delay: -rand(i + 150) * 25,
        sway: (rand(i + 200) - 0.5) * 120,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="fog-tint" />
      <div className="fog" />
      <div className="fog f2" />
      <div className="fog f3" />
      <div className="fog-side" />
      <div className="fog-side right" />
      {embers.map((e, i) => (
        <span
          key={i}
          className="ember"
          style={
            {
              left: `${e.left}%`,
              width: e.size,
              height: e.size,
              animationDuration: `${e.dur}s`,
              animationDelay: `${e.delay}s`,
              '--sway': `${e.sway}px`,
            } as CSSProperties
          }
        />
      ))}
      {/* edge vignette */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 60%, rgba(0,0,0,0.65))' }} />
    </div>
  );
}

/** A few embers drifting OVER the cards, so motion is visible everywhere. */
export function ForegroundEmbers() {
  const list = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: rand(i + 400) * 100,
        size: 2 + rand(i + 450) * 3,
        dur: 12 + rand(i + 500) * 10,
        delay: -rand(i + 550) * 20,
        sway: (rand(i + 600) - 0.5) * 160,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden mix-blend-screen opacity-70" aria-hidden>
      {list.map((e, i) => (
        <span
          key={i}
          className="ember"
          style={{ left: `${e.left}%`, width: e.size, height: e.size, animationDuration: `${e.dur}s`, animationDelay: `${e.delay}s`, '--sway': `${e.sway}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Gothic wax candle with a flickering flame. */
export function Candle({ height = 70, className = '' }: { height?: number; className?: string }) {
  const h = height;
  return (
    <svg viewBox={`0 0 30 ${h + 34}`} width={30} height={h + 34} className={className} aria-hidden>
      <defs>
        <radialGradient id="flameGlow">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wax" x1="0" x2="1">
          <stop offset="0%" stopColor="#d8d0bd" />
          <stop offset="50%" stopColor="#f3f0e6" />
          <stop offset="100%" stopColor="#a8a08c" />
        </linearGradient>
      </defs>
      <circle cx="15" cy="16" r="15" fill="url(#flameGlow)" className="flame-glow" />
      <g className="flame">
        <path d="M15 4 C 19 11 20 16 15 22 C 10 16 11 11 15 4 Z" fill="#F59E0B" />
        <path d="M15 10 C 17 14 17 17 15 21 C 13 17 13 14 15 10 Z" fill="#FEF3C7" />
      </g>
      <line x1="15" y1="21" x2="15" y2="25" stroke="#1a1a1a" strokeWidth="1.2" />
      <rect x="9" y="24" width="12" height={h} rx="1.5" fill="url(#wax)" />
      {/* drips */}
      <path d={`M9 26 q0 8 2 10 q2 -2 1 -10 z`} fill="#f3f0e6" />
      <path d={`M18 26 q0 14 2 16 q1 -6 1 -16 z`} fill="#e8e1cf" />
      {/* holder */}
      <path d={`M3 ${h + 24} h24 l-3 5 h-18 z`} fill="#8a6a24" />
      <rect x="11" y={h + 29} width="8" height="5" fill="#6b511b" />
    </svg>
  );
}

/** Glowing crimson wax seal with a crescent sigil. */
export function WaxSeal({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={`wax-seal ${className}`} aria-hidden>
      <defs>
        <radialGradient id="waxRed" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="50%" stopColor="#be123c" />
          <stop offset="100%" stopColor="#4c0519" />
        </radialGradient>
      </defs>
      <path
        d="M20 1.5 C 25 2 27 4 31 4.5 C 35 6 36 10 37.5 13 C 39 17 38 21 38.5 24 C 37 29 34 32 31 35 C 27 38 23 38.5 20 38.5 C 15 38 12 37 9 35 C 5 32 3 28 2 24 C 1.5 19 2 15 3.5 11 C 6 6 9 4 13 2.5 C 15.5 1.7 18 1.6 20 1.5 Z"
        fill="url(#waxRed)"
      />
      <circle cx="20" cy="20" r="12.5" fill="none" stroke="#4c0519" strokeWidth="1.2" opacity="0.8" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#fda4af" strokeWidth="0.5" opacity="0.5" />
      <path d="M17 12 a8 8 0 1 0 9 12 a6.2 6.2 0 1 1 -9 -12 z" fill="#4c0519" opacity="0.85" />
      <path d="M26 13 l0.8 -2.4 l0.8 2.4 l2.4 0.8 l-2.4 0.8 l-0.8 2.4 l-0.8 -2.4 l-2.4 -0.8 z" fill="#fecdd3" opacity="0.8" />
    </svg>
  );
}
