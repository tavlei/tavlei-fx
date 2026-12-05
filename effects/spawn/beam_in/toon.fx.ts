// spawn/beam_in, toon (tech; basic): a unit is beamed in. Anticipation: a flat six-spoke pad (outlined hex-like burst
// and ring) pops open on the ground. Impact: a column of scanlines (a cylinder cut by noise stretched sideways into
// horizontal bars: dark outline, cyan band, pale core) snaps up from the pad, a hard scan ring sweeps up the body and back
// down, with a one-frame glitch blink in the middle. Dissipation: the scanline column steps out and sinks back into the
// pad, the scan ring snaps shut, small square-ish bits fly up and the pad folds in. Short, so the entrance does not hide the unit for long;
// small and low saturation (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

/** Tech ramp of taxonomy/element.yaml, dark to light. */
const P = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Scanlines: one thin upright column of the `disc` mask (cols trick), so the noise uvs span 1/15 of the width: cells
 * are wide and short on the cylinder, horizontal bars. A fixed threshold: the bars stay whole; the column goes out in
 * alpha steps and sinks back into the pad. */
const bars = { node: 'noise' as const, scale: 4, scroll: [0, 0.35] as [number, number], octaves: 1 as const, seed: 3 };
const cut = (at: number): MaterialStack => ({ nodes: [bars, { node: 'dissolve', from: at, to: at, edge: 0, edgeColor: '#000000' }] });
const materials: Record<string, MaterialStack> = {
  scan_outline: cut(0.32),
  scan_band: cut(0.37),
  scan_core: cut(0.68),
};
const sheet = { cols: 15, rows: 1, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
const column = (r: number, mat: string) => ({
  textureSheet: sheet,
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const,
    mesh: { procedural: 'cone' as const, radiusBottom: r, radiusTop: r, height: 2, segments: 6 },
  },
});

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const FLAT = (texture: 'ring_hard' | 'flash' | 'disc') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** The column snaps up from a flat sliver (y scale is uniform, so it grows from the pad outwards), settles, then sinks
 * back into the pad. */
const SNAP: [number, number][] = [[0, 0.3], [0.1, 1.06], [0.18, 1], [0.7, 0.95], [0.9, 0.45], [1, 0.1]];
/** One-frame glitch blink: alpha dips for ~0.05 s in the middle of the column's life (kept high: a low alpha turns grey on light ground). */
const blink = (c: string, a: number): Gradient => bandsAt([[0, c, a], [0.44, c, a * 0.85], [0.5, c, a]]);
const T_HIT = 0.2;
/** The scan ring keeps full size, then snaps shut at the end of its fall (no fade). */
const RING_OUT: [number, number][] = [[0, 1], [0.8, 1], [1, 0.15]];
const PAD: [number, number][] = [[0, 0.1], [0.15, 1.12], [0.25, 1], [0.75, 1], [1, 0.2]];

const emitters: Emitter[] = [
  // Anticipation: the pad pops open on the ground, a six-spoke burst inside a ring, both outlined.
  em({ id: 'pad_ring_back', phase: 'anticipation', lifetime: 0.95, size: 1.55, sizeOverLifetime: PAD, colorOverLifetime: bandsAt([[0, P[0], 0.95]]), render: FLAT('ring_hard') }),
  em({ id: 'pad_ring', phase: 'anticipation', lifetime: 0.95, size: 1.47, sizeOverLifetime: PAD, colorOverLifetime: bandsAt([[0, P[3], 1], [0.3, P[2], 1]]), render: FLAT('ring_hard') }),
  em({ id: 'pad_spokes', phase: 'anticipation', lifetime: 0.9, size: 1.2, rotation: 30, sizeOverLifetime: PAD, colorOverLifetime: bandsAt([[0, P[2], 0.9], [0.3, P[1], 0.85]]), render: FLAT('flash') }),
  // Impact: the scanline column, outline, band, core.
  em({ id: 'scan_outline', phase: 'impact', lifetime: 0.62, size: 1, sizeOverLifetime: SNAP, colorOverLifetime: blink(P[1], 1), ...column(0.5, 'scan_outline') }),
  em({ id: 'scan_band', phase: 'impact', lifetime: 0.6, size: 1, sizeOverLifetime: SNAP, colorOverLifetime: blink(P[2], 1), ...column(0.47, 'scan_band') }),
  em({ id: 'scan_core', phase: 'impact', lifetime: 0.56, size: 1, sizeOverLifetime: SNAP, colorOverLifetime: blink(P[3], 1), ...column(0.45, 'scan_core') }),
  // The scan ring: thrown up the body and pulled back down by gravity (up 1 m and back in 0.8 s), outlined.
  em({ id: 'sweep_back', phase: 'impact', lifetime: 0.78, size: 1.25, velocity: [0, 5, 0], gravity: 12.5, space: 'world', colorOverLifetime: bandsAt([[0, P[0], 1]]), sizeOverLifetime: RING_OUT, render: FLAT('ring_hard') }),
  em({ id: 'sweep', phase: 'impact', lifetime: 0.78, size: 1.17, velocity: [0, 5, 0], gravity: 12.5, space: 'world', colorOverLifetime: bandsAt([[0, P[4], 1], [0.2, P[3], 1], [0.55, P[2], 1]]), sizeOverLifetime: RING_OUT, render: FLAT('ring_hard') }),
  // Dissipation: square-ish bits fly up off the column.
  em({
    id: 'bits', phase: 'impact', lifetime: [0.4, 0.6], size: [0.06, 0.09], maxParticles: 16, bursts: [{ time: 0.3, count: 12 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', speed: [0.3, 0.7], velocity: [0, 2.2, 0], rotation: [45, 45],
    sizeOverLifetime: [[0, 1], [0.5, 1], [0.5, 0.7], [1, 0.7]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.7, P[2], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'spawn/beam_in',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_HIT },
    { name: 'impact', start: T_HIT, end: T_HIT + 0.12 },
    { name: 'dissipation', start: T_HIT + 0.12, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: { tech: { gradients: {} } },
  materials,
  emitters,
  rigView: 'elevated',
});
