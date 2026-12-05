// spawn/respawn, toon (holy; basic): a unit comes back. Anticipation: a halo ring opens flat on the ground and a thin
// guide ray drops onto it from above. Impact: a short column of banded light (dark-gold outline, gold band, cream core,
// cut by upward rays of noise) slams down and pops wide, a star flashes at the unit's chest height and a ring snaps out
// on the ground. Dissipation: the column thins away from the outside in, feathers (tumbling crescents) and motes float
// up, the halo shrinks under the unit. Short, so the entrance does not hide the unit for long; small and low saturation
// (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

/** Holy ramp of taxonomy/element.yaml, dark to light. */
const P = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Column bands: the same noise rays (stretched up by the sheet row trick), a lower threshold is a wider band. The
 * threshold climbs over each copy's life, so the column breaks into rays and thins away. */
const rays = { node: 'noise' as const, scale: 2, scroll: [0, -0.04] as [number, number], octaves: 1 as const, seed: 5 };
const cut = (from: number, to: number): MaterialStack => ({ nodes: [rays, { node: 'dissolve', from, to, edge: 0, edgeColor: '#000000' }] });
const materials: Record<string, MaterialStack> = {
  col_outline: cut(0.05, 0.62),
  col_band: cut(0.12, 0.7),
  col_core: cut(0.32, 0.9),
};
const sheet = { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
const column = (r: number, mat: string) => ({
  textureSheet: sheet,
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const,
    mesh: { procedural: 'cone' as const, radiusBottom: r, radiusTop: r, height: 1.9, segments: 32 },
  },
});

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const FLAT = (texture: 'ring_hard' | 'star') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
const BILL = (texture: 'disc' | 'star' | 'crescent') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** The column slams in wide, settles, then narrows. */
const SLAM: [number, number][] = [[0, 0.6], [0.08, 1.16], [0.2, 1], [1, 0.8]];
const T_HIT = 0.22;

const emitters: Emitter[] = [
  // Anticipation: the halo opens on the ground (outlined), a thin guide ray drops onto it.
  em({ id: 'halo_back', phase: 'anticipation', lifetime: 1.05, size: 1.5, sizeOverLifetime: [[0, 0.1], [0.12, 1.1], [0.2, 1], [0.7, 0.95], [1, 0.3]], colorOverLifetime: bandsAt([[0, P[0], 0.9], [0.7, P[0], 0.7], [0.85, P[0], 0.4]]), render: FLAT('ring_hard') }),
  em({ id: 'halo', phase: 'anticipation', lifetime: 1.05, size: 1.42, sizeOverLifetime: [[0, 0.1], [0.12, 1.1], [0.2, 1], [0.7, 0.95], [1, 0.3]], colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1], [0.85, P[1], 0.6]]), render: FLAT('ring_hard') }),
  em({ id: 'guide', phase: 'anticipation', lifetime: T_HIT + 0.02, size: 1, colorOverLifetime: bandsAt([[0, P[3], 0.5], [0.5, P[3], 0.8], [0.8, P[4], 1]]), ...column(0.03, 'col_core') }),
  // Impact: the column. Outline, gold band, cream core.
  em({ id: 'col_outline', phase: 'impact', lifetime: 0.6, size: 1, sizeOverLifetime: SLAM, colorOverLifetime: bandsAt([[0, P[0], 0.95]]), ...column(0.42, 'col_outline') }),
  em({ id: 'col_band', phase: 'impact', lifetime: 0.58, size: 1, sizeOverLifetime: SLAM, colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, P[1], 1]]), ...column(0.38, 'col_band') }),
  em({ id: 'col_core', phase: 'impact', lifetime: 0.5, size: 1, sizeOverLifetime: SLAM, colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1]]), ...column(0.2, 'col_core') }),
  // The ground ring snaps out.
  em({ id: 'ring_back', phase: 'impact', lifetime: 0.34, size: 2.1, sizeOverLifetime: [[0, 0.2], [0.3, 0.9], [1, 1.1]], colorOverLifetime: bandsAt([[0, P[0], 0.9], [0.4, P[0], 0.6], [0.7, P[0], 0.25]]), render: FLAT('ring_hard') }),
  em({ id: 'ring', phase: 'impact', lifetime: 0.34, size: 2.0, sizeOverLifetime: [[0, 0.2], [0.3, 0.9], [1, 1.1]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.2, P[3], 1], [0.45, P[2], 0.8], [0.7, P[1], 0.4]]), render: FLAT('ring_hard') }),
  // The star flash at chest height (drifts up from the ground point to ~1 m in its short life).
  em({ id: 'star_back', phase: 'impact', lifetime: 0.2, size: 1.05, velocity: [0, 5, 0], space: 'world', sizeOverLifetime: [[0, 0.3], [0.3, 1.25], [1, 0.3]], colorOverLifetime: bandsAt([[0, P[0], 1], [0.6, P[1], 0.8]]), render: BILL('star') }),
  em({ id: 'star', phase: 'impact', lifetime: 0.2, size: 0.85, velocity: [0, 5, 0], space: 'world', sizeOverLifetime: [[0, 0.3], [0.3, 1.25], [1, 0.3]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.7, P[2], 0.8]]), render: BILL('star') }),
  // Dissipation: feathers and motes float up.
  em({
    id: 'feathers', phase: 'impact', lifetime: [0.7, 0.9], size: [0.18, 0.24], maxParticles: 8, bursts: [{ time: 0.05, count: 6 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', speed: [0.3, 0.6], velocity: [0, 0.9, 0], gravity: -0.3, rotation: [-50, 50],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [1, 0.3]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.45, P[3], 1], [0.8, P[2], 0.8]]), render: BILL('crescent'),
  }),
  em({
    id: 'motes', phase: 'impact', lifetime: [0.5, 0.7], size: [0.06, 0.08], maxParticles: 14, bursts: [{ time: 0.02, count: 12 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', speed: [0.4, 0.8], velocity: [0, 1.6, 0],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.7, P[2], 1]]), render: BILL('disc'),
  }),
];

export default defineEffect({
  id: 'spawn/respawn',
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
  defaultElement: 'holy',
  elements: { holy: { gradients: {} } },
  materials,
  emitters,
  rigView: 'elevated',
});
