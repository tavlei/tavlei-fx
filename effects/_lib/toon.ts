// Shared authoring helpers for toon effects (docs/style/toon.md). Not an effect: fx:build only reads `*.fx.ts`.
import type { Gradient } from '../../spec/src/fxir';

/** An element ramp of taxonomy/element.yaml, dark to light (5 stops). */
export type Palette = readonly [string, string, string, string, string];

export const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
export const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
export const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp over the particle's life: one flat band per entry, equal widths, no blending between bands. */
export function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Hard-stop ramp with explicit band starts: `[[t0, color, a], [t1, color, a], ...]`, t0 = 0. */
export function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
