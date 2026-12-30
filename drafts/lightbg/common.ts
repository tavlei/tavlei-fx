// Shared helpers for the light-background drafts (docs/reports/2026-12-06-light-bg-options). Drafts only: nothing here
// is published or listed in the catalog; the shipped effects in effects/ are unchanged.
import type { Emitter, Fxir, Gradient } from '../../spec/src/fxir';
import orb from '../../effects/projectile/orb/toon.fx';
import coin from '../../effects/pickup/coin/toon.fx';

export { orb, coin };

/** Fire ramp of projectile/orb toon (taxonomy/element.yaml), dark to light. */
export const FIRE = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Neutral ramp of pickup/coin toon, dark to light. */
export const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp, equal-width bands (as in the orb). */
export function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Hard-stop ramp with explicit band starts (as in the coin). */
export function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

export const byId = (fx: Fxir, id: string): Emitter => {
  const e = fx.emitters.find((x) => x.id === id);
  if (!e) throw new Error(`no emitter ${id}`);
  return structuredClone(e);
};

/** The source effect with new emitters, one element (its default), no per-element overrides. */
export function draft(fx: Fxir, emitters: Emitter[]): Fxir {
  return { ...structuredClone(fx), elements: { [fx.defaultElement]: { gradients: {} } }, emitters };
}

/** Ink textures from make-ink.ts (asset root: drafts/lightbg). */
export const INK_DISC = { file: 'textures/ink_disc.png' } as const;
export const INK_STAR = { file: 'textures/ink_star.png' } as const;
export const INK_PUFF = { file: 'textures/ink_puff.png' } as const;
