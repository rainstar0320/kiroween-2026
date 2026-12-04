import type { CSSProperties, ReactNode } from 'react';

/** Baroque corner: crescent, filigree curls and a 4-point star. Drawn for the top-left corner. */
function Corner({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 46 46" className={`grimoire-corner ${className}`} style={style} aria-hidden>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M2 30 V6 Q2 2 6 2 H30" strokeWidth="1.4" />
        <path d="M6 24 V10 Q6 6 10 6 H24" strokeWidth="0.8" opacity="0.7" />
        <path d="M10 10 C 18 10 20 18 14 20 C 10 21 9 16 13 15.5" strokeWidth="1" />
        <path d="M30 2 C 34 6 38 4 40 2" strokeWidth="0.9" />
        <path d="M2 30 C 6 34 4 38 2 40" strokeWidth="0.9" />
        <path d="M24 6 C 28 10 32 8 34 6" strokeWidth="0.7" opacity="0.7" />
        <path d="M6 24 C 10 28 8 32 6 34" strokeWidth="0.7" opacity="0.7" />
      </g>
      {/* crescent */}
      <path d="M22 14 a6 6 0 1 0 6 8 a4.6 4.6 0 1 1 -6 -8 z" fill="var(--regime)" className="ease-regime" opacity="0.9" />
      {/* 4-point star */}
      <path d="M8 8 l1.2 -4 l1.2 4 l4 1.2 l-4 1.2 l-1.2 4 l-1.2 -4 l-4 -1.2 z" fill="#F6E3A8" transform="translate(-1.2 -1.2)" />
      <circle cx="40" cy="2" r="1.2" fill="currentColor" />
      <circle cx="2" cy="40" r="1.2" fill="currentColor" />
    </svg>
  );
}

interface Props {
  num?: string;
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  compact?: boolean;
}

export default function GrimoireCard({ num, title, right, children, className = '', compact }: Props) {
  return (
    <section className={`grimoire ease-regime ${className}`}>
      <Corner className="left-1 top-1" />
      <Corner className="right-1 top-1" style={{ transform: 'scaleX(-1)' }} />
      <Corner className="left-1 bottom-1" style={{ transform: 'scaleY(-1)' }} />
      <Corner className="right-1 bottom-1" style={{ transform: 'scale(-1,-1)' }} />
      {title && compact && (
        <header className="relative flex flex-nowrap items-center justify-between gap-2 mb-4 px-4 min-w-0">
          <h2 className="font-display text-xs tracking-[0.14em] uppercase whitespace-nowrap min-w-0">
            <span className="gold-text font-bold">{num}</span>
            <span className="text-gold/60 mx-1.5">·</span>
            <span className="text-bone/90">{title}</span>
          </h2>
          <div className="shrink-0">{right}</div>
        </header>
      )}
      {title && !compact && (
        <header className="relative flex flex-wrap items-center gap-3 mb-4 px-6">
          <div className="flex items-center gap-2 mr-auto min-w-0">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-gold" />
            <h2 className="font-display text-[13px] sm:text-sm tracking-[0.22em] uppercase whitespace-nowrap">
              <span className="gold-text font-bold">{num}</span>
              <span className="text-gold/60 mx-2">·</span>
              <span className="text-bone/90">{title}</span>
            </h2>
            <span className="h-px w-10 bg-gradient-to-r from-gold to-transparent hidden sm:block" />
          </div>
          {right}
        </header>
      )}
      <div className="relative">{children}</div>
    </section>
  );
}
