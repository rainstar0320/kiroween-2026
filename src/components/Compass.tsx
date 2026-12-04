import type { Regime, Thresholds } from '../engine/strategy';
import type { Dict } from '../i18n';

interface Props {
  ahr: number;
  mvrv: number;
  fgi: number;
  regime: Regime;
  t: Thresholds;
  d: Dict;
  ahrLabel: string;
}

const C = 160;
const START = -135;
const SWEEP = 270;
const AHR_MAX = 2.5;
const MVRV_MAX = 3.8;

function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)];
}
function arc(r: number, a0: number, a1: number): string {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}
const ang = (v: number, max: number) => START + (Math.min(Math.max(v, 0), max) / max) * SWEEP;

const PLANETS = ['☉', '☽', '☿', '♀', '♂', '♃', '♄', '🜁', '🜂', '🜃', '🜄', '🜍'];
const ZODIAC = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

/** Glyphs set around a ring, each turned to face outward. */
function GlyphRing({ r, glyphs, size, fill, repeat = 1 }: { r: number; glyphs: string[]; size: number; fill: string; repeat?: number }) {
  const all = Array.from({ length: repeat }, () => glyphs).flat();
  return (
    <>
      {all.map((g, i) => {
        const a = (360 / all.length) * i;
        const [x, y] = polar(r, a);
        return (
          <text key={i} x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central" transform={`rotate(${a} ${x} ${y})`} className="glyph">
            {g}
          </text>
        );
      })}
    </>
  );
}

const SHADOW: Record<Regime, number> = { BLOOD_MOON: 0, TWILIGHT: 24, WANING: 46, SILENT: 88, FOMO_CURSE: 0 };

function Bat({ r, phase, scale = 1 }: { r: number; phase: number; scale?: number }) {
  return (
    <g style={{ animationDelay: `${-phase}s` }} className="bat">
      <g transform={`translate(${C} ${C - r}) scale(${scale})`}>
        <g className="bat-wing">
          <path d="M0 0 C -3 -4 -8 -5 -14 -2 C -11 -1 -10 1 -9 3 C -7 1 -5 1 -4 3 C -3 1 -1 1 0 2 C 1 1 3 1 4 3 C 5 1 7 1 9 3 C 10 1 11 -1 14 -2 C 8 -5 3 -4 0 0 Z" fill="#1a0a10" stroke="#FB7185" strokeOpacity="0.95" strokeWidth="1.1" strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
}

export default function Compass({ ahr, mvrv, regime, t, ahrLabel }: Omit<Props, 'fgi' | 'd'>) {
  const aAng = ang(ahr, AHR_MAX);
  const mAng = ang(mvrv, MVRV_MAX);
  const accent = 'var(--regime)';
  const chained = regime === 'FOMO_CURSE';
  const blood = regime === 'BLOOD_MOON';
  const sh = SHADOW[regime];

  const ahrZones: [number, number, string][] = [
    [0, t.buyT1, '#E11D48'],
    [t.buyT1, t.buyT2, '#8B5CF6'],
    [t.buyT2, t.buyT3, '#F59E0B'],
    [t.buyT3, AHR_MAX, '#3f4656'],
  ];
  const mvrvZones: [number, number, string][] = [
    [0, t.sellT1, '#2b3140'],
    [t.sellT1, t.sellT2, '#FDBA74'],
    [t.sellT2, t.sellT3, '#F97316'],
    [t.sellT3, MVRV_MAX, '#C2410C'],
  ];

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[400px] mx-auto select-none overflow-visible" role="img" aria-label={`${ahrLabel} ${ahr.toFixed(2)}, MVRV ${mvrv.toFixed(2)}`}>
      <defs>
        <radialGradient id="moonGrad" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F3F0E6" stopOpacity={blood ? 0.3 : 0.92} />
          <stop offset="55%" style={{ stopColor: accent }} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#14040a" />
        </radialGradient>
        <radialGradient id="coronaGrad">
          <stop offset="55%" style={{ stopColor: accent }} stopOpacity="0" />
          <stop offset="70%" style={{ stopColor: accent }} stopOpacity="0.55" />
          <stop offset="100%" style={{ stopColor: accent }} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldLine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#F6E3A8" />
          <stop offset="100%" stopColor="#8A6A24" />
        </linearGradient>
        <clipPath id="moonClip">
          <circle cx={C} cy={C} r="62" />
        </clipPath>
      </defs>

      {/* outer bezel */}
      <circle cx={C} cy={C} r="158" fill="#0b090f" stroke="url(#goldLine)" strokeWidth="1.5" />
      <circle cx={C} cy={C} r="154" fill="none" stroke="#C9A24B" strokeOpacity="0.35" />
      {Array.from({ length: 120 }).map((_, i) => {
        const [x0, y0] = polar(154, i * 3);
        const [x1, y1] = polar(i % 10 === 0 ? 146 : 150, i * 3);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#C9A24B" strokeOpacity={i % 10 === 0 ? 0.7 : 0.3} />;
      })}

      {/* Ring A: planets & elements, slow */}
      <g className="spin-slow">
        <GlyphRing r={138} glyphs={PLANETS} size={11} fill="#E9D9A6" repeat={2} />
      </g>
      <circle cx={C} cy={C} r="130" fill="none" stroke="#C9A24B" strokeOpacity="0.4" />

      {/* AHR999 gauge */}
      {ahrZones.map(([a, b, c], i) => (
        <path key={i} d={arc(124, ang(a, AHR_MAX), ang(b, AHR_MAX))} stroke={c} strokeWidth="9" fill="none" strokeOpacity="0.85" />
      ))}

      {/* Ring B: zodiac, counter-rotating */}
      <g className="spin-rev">
        <circle cx={C} cy={C} r="113" fill="none" stroke="#C9A24B" strokeOpacity="0.25" strokeDasharray="2 4" />
        <GlyphRing r={106} glyphs={ZODIAC} size={9} fill="#b9a8e8" />
      </g>

      {/* MVRV gauge */}
      {mvrvZones.map(([a, b, c], i) => (
        <path key={i} d={arc(96, ang(a, MVRV_MAX), ang(b, MVRV_MAX))} stroke={c} strokeWidth="5" fill="none" strokeOpacity="0.85" />
      ))}

      {/* Ring C: hexagram + stars, medium */}
      <g className="spin-mid" opacity="0.5">
        <polygon points={[0, 120, 240].map((a) => polar(86, a).join(',')).join(' ')} fill="none" stroke="#C9A24B" strokeOpacity="0.5" />
        <polygon points={[60, 180, 300].map((a) => polar(86, a).join(',')).join(' ')} fill="none" stroke="#C9A24B" strokeOpacity="0.5" />
        {Array.from({ length: 6 }).map((_, i) => {
          const [x, y] = polar(86, i * 60);
          return <circle key={i} cx={x} cy={y} r="2" fill="#F6E3A8" />;
        })}
      </g>

      {/* Corona + moon */}
      <circle cx={C} cy={C} r="84" fill="url(#coronaGrad)" className="corona" />
      {/* zero-filter halo: a wide faint ring under the moon */}
      <circle cx={C} cy={C} r="66" fill="none" style={{ stroke: accent }} strokeOpacity="0.28" strokeWidth="8" />
      <circle cx={C} cy={C} r="62" fill="url(#moonGrad)" />
      <g clipPath="url(#moonClip)">
        <circle cx={C + 14} cy={C - 10} r="10" fill="#000" fillOpacity="0.16" />
        <circle cx={C - 20} cy={C + 16} r="14" fill="#000" fillOpacity="0.14" />
        <circle cx={C - 4} cy={C - 28} r="6" fill="#000" fillOpacity="0.18" />
        <circle cx={C + sh} cy={C - sh * 0.2} r="62" fill="#09090D" fillOpacity="0.93" style={{ transition: 'cx 500ms, cy 500ms' }} />
      </g>

      {blood && (
        <g>
          <Bat r={78} phase={0} scale={1.5} />
          <Bat r={92} phase={6} scale={1.1} />
          <Bat r={70} phase={11} scale={0.9} />
        </g>
      )}

      {/* MVRV marker */}
      <g className="needle" style={{ transform: `rotate(${mAng}deg)` }}>
        <path d={`M ${C} ${C - 103} l 5 7 l -5 7 l -5 -7 z`} fill="#F97316" stroke="#FEF3C7" strokeWidth="0.8" />
      </g>

      {/* Ornate AHR needle */}
      <g className="needle" style={{ transform: `rotate(${aAng}deg)` }}>
        {/* glow = wide faint stroke under the crisp blade */}
        <path d={`M ${C} ${C - 132} L ${C + 4} ${C - 112} L ${C + 1.6} ${C - 30} L ${C - 1.6} ${C - 30} L ${C - 4} ${C - 112} Z`} fill="none" style={{ stroke: accent }} strokeOpacity="0.35" strokeWidth="5" strokeLinejoin="round" />
        <path d={`M ${C} ${C - 132} L ${C + 4} ${C - 112} L ${C + 1.6} ${C - 30} L ${C - 1.6} ${C - 30} L ${C - 4} ${C - 112} Z`} fill="url(#goldLine)" />
        <path d={`M ${C} ${C - 124} l 3 10 l -3 4 l -3 -4 z`} style={{ fill: accent }} />
        <circle cx={C} cy={C - 66} r="3.2" fill="none" stroke="#F6E3A8" strokeWidth="1" />
        <path d={`M ${C - 1.4} ${C + 18} L ${C + 1.4} ${C + 18} L ${C + 6} ${C + 32} L ${C - 6} ${C + 32} Z`} fill="#8A6A24" />
      </g>
      <circle cx={C} cy={C} r="7" fill="#0b090f" stroke="#F6E3A8" strokeWidth="1.5" />
      <circle cx={C} cy={C} r="2.5" style={{ fill: accent }} />

      {chained && (
        <>
          {/* glow pass (wide, faint) then crisp links — no SVG filter */}
          <path d="M 76 76 L 244 244 M 244 76 L 76 244" stroke="#F97316" strokeOpacity="0.22" strokeWidth="14" strokeLinecap="round" fill="none" />
          <g strokeWidth="3" fill="none">
            {Array.from({ length: 11 }).map((_, i) => {
              const x = 80 + i * 16;
              return <ellipse key={'a' + i} cx={x} cy={x} rx="9" ry="4.5" transform={`rotate(45 ${x} ${x})`} stroke={i % 2 ? '#FDBA74' : '#B45309'} />;
            })}
            {Array.from({ length: 11 }).map((_, i) => {
              const x = 240 - i * 16;
              const y = 80 + i * 16;
              return <ellipse key={'b' + i} cx={x} cy={y} rx="9" ry="4.5" transform={`rotate(-45 ${x} ${y})`} stroke={i % 2 ? '#FDBA74' : '#B45309'} />;
            })}
          </g>
        </>
      )}

      {/* gauge labels in the open bottom arc */}
      <text x={polar(124, 180 - 32)[0]} y={polar(124, 180 - 32)[1]} fill="#E9D9A6" fontSize="8" textAnchor="middle" className="num">
        {ahrLabel}
      </text>
      <text x={polar(96, 180 + 34)[0]} y={polar(96, 180 + 34)[1]} fill="#FDBA74" fontSize="8" textAnchor="middle" className="num">
        MVRV
      </text>
    </svg>
  );
}

export function CompassReadout({ ahr, mvrv, fgi, d, ahrLabel }: Pick<Props, 'ahr' | 'mvrv' | 'fgi' | 'd' | 'ahrLabel'>) {
  return (
    <div className="flex justify-center gap-4 text-xs num mt-2">
      <span className="text-bone">
        <span className="text-gold">◐</span> {d.compass.buyZone} · {ahrLabel} {ahr.toFixed(3)}
      </span>
      <span className="text-bone">
        <span className="text-orange-400">◆</span> {d.compass.sellZone} · MVRV {mvrv.toFixed(3)}
      </span>
      <span className="text-ash">FGI {fgi}</span>
    </div>
  );
}
