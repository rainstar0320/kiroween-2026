import { useEffect, useRef, useState } from 'react';

/** Keep something mounted for `ms` after `active` turns false, flagged as leaving. */
export function useExit(active: boolean, ms: number): { mounted: boolean; leaving: boolean } {
  const [mounted, setMounted] = useState(active);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (active) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    if (!mounted) return;
    setLeaving(true);
    const id = window.setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ms]);
  return { mounted, leaving };
}

/** Run `fn(next, prev)` when `value` changes, skipping the first render. */
export function useOnChange<T>(value: T, fn: (next: T, prev: T) => void): void {
  const prev = useRef(value);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      prev.current = value;
      return;
    }
    if (prev.current !== value) {
      fn(value, prev.current);
      prev.current = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}

/** Tween a number toward its target with an ease-out curve (default 220 ms). */
export function useAnimatedNumber(target: number, ms = 220): number {
  const [v, setV] = useState(target);
  const from = useRef(target);
  const cur = useRef(target);
  useEffect(() => {
    if (!Number.isFinite(target)) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      cur.current = target;
      setV(target);
      return;
    }
    from.current = cur.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - k) ** 3;
      cur.current = from.current + (target - from.current) * e;
      setV(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/** A callback whose identity never changes but always runs the latest closure (keeps React.memo children quiet). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useStableCallback<A extends any[], R>(fn: (...args: A) => R): (...args: A) => R {
  const ref = useRef(fn);
  ref.current = fn;
  const stable = useRef((...args: A) => ref.current(...args));
  return stable.current;
}
