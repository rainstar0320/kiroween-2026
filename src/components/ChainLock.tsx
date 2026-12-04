import type { CSSProperties } from 'react';

const W = 200;
const H = 120;

function links(x0: number, y0: number, x1: number, y1: number, n: number) {
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return Array.from({ length: n }, (_, i) => {
    const f = i / (n - 1);
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, ang, even: i % 2 === 0 };
  });
}

const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const r = 30 + (i % 3) * 12;
  return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, c: i % 2 ? '#FDE68A' : '#F97316' };
});

/** Iron chains that slam across the Buy altar (or dissolve when `leaving`). */
export default function ChainLock({ leaving, flash = false }: { leaving: boolean; flash?: boolean }) {
  const a = links(-6, -4, W + 6, H + 4, 15);
  const b = links(W + 6, -4, -6, H + 4, 15);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 w-full h-full pointer-events-none ${leaving ? 'unseal' : ''} ${flash && !leaving ? 'chain-flash' : ''}`} aria-hidden>
      <defs>
        <linearGradient id="ironA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d6d3d1" />
          <stop offset="50%" stopColor="#78716c" />
          <stop offset="100%" stopColor="#292524" />
        </linearGradient>
        <filter id="chainGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#000" floodOpacity="0.9" />
          <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#F97316" floodOpacity="0.55" />
        </filter>
        <mask id="chainMaskA">
          <path d={`M -6 -4 L ${W + 6} ${H + 4}`} stroke="#fff" strokeWidth="24" pathLength={100} className="chain-draw" style={{ '--len': 100 } as CSSProperties} />
        </mask>
        <mask id="chainMaskB">
          <path d={`M ${W + 6} -4 L -6 ${H + 4}`} stroke="#fff" strokeWidth="24" pathLength={100} className="chain-draw b" style={{ '--len': 100 } as CSSProperties} />
        </mask>
      </defs>
      <rect width={W} height={H} fill="#000" opacity={leaving ? 0 : 0.35} style={{ transition: 'opacity 500ms' }} />
      {[
        { list: a, mask: 'chainMaskA' },
        { list: b, mask: 'chainMaskB' },
      ].map(({ list, mask }) => (
        <g key={mask} mask={`url(#${mask})`} filter="url(#chainGlow)">
          {list.map((l, i) =>
            l.even ? (
              <ellipse key={i} cx={l.x} cy={l.y} rx="9" ry="4.6" transform={`rotate(${l.ang} ${l.x} ${l.y})`} fill="none" stroke="url(#ironA)" strokeWidth="3.4" />
            ) : (
              <g key={i} transform={`rotate(${l.ang} ${l.x} ${l.y})`}>
                <rect x={l.x - 8} y={l.y - 1.6} width="16" height="3.2" rx="1.6" fill="#57534e" stroke="#d6d3d1" strokeWidth="0.6" />
              </g>
            ),
          )}
        </g>
      ))}
      {/* sparks at impact */}
      <g transform={`translate(${W / 2} ${H / 2})`}>
        {!leaving &&
          SPARKS.map((s, i) => (
            <circle key={i} r="1.8" fill={s.c} className="spark" style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px` } as CSSProperties} />
          ))}
      </g>
      {/* padlock */}
      <g className="padlock-drop">
        <g transform={`translate(${W / 2} ${H / 2})`}>
          <circle r="22" fill="#F97316" opacity="0.25" className="glow-pulse" />
          <path d="M-9 -6 v-7 a9 9 0 0 1 18 0 v7" fill="none" stroke="#a8a29e" strokeWidth="3.4" />
          <rect x="-13" y="-7" width="26" height="22" rx="3" fill="url(#ironA)" stroke="#FDE68A" strokeWidth="1" />
          <circle cx="0" cy="2" r="3" fill="#1c1917" />
          <rect x="-1.2" y="3" width="2.4" height="6" fill="#1c1917" />
        </g>
      </g>
    </svg>
  );
}
