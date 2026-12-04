import type { Fxir, PhaseName } from '../fxir';

/** Phase with start <= t < end; null if none or t >= duration. */
export function phaseAt(fx: Fxir, t: number): PhaseName | null {
  if (t >= fx.duration) return null;
  for (const p of fx.phases) if (p.start <= t && t < p.end) return p.name;
  return null;
}

/** Start of the 'impact' phase; throws if the effect has none. */
export function hitTime(fx: Fxir): number {
  const p = fx.phases.find((x) => x.name === 'impact');
  if (!p) throw new Error(`effect "${fx.id}" has no impact phase`);
  return p.start;
}
