// sky_strike/hail, toon (ice; damage tier): a shower of hailstones onto a marked area. Telegraph: an outlined ice ring
// snaps open on the ground with a scale pop and thin rings close in from its edge to the centre like a countdown.
// Travel: fat hailstones drop out of the sky one after another, each a dark outline disc under a light ice body with a
// white crystal glint and a short speed streak above it. Impact: each stone lands at its own fixed spot inside the ring
// (deterministic throws, so the outline, body and glint stay concentric) and shatters: a four-point white flash over a
// darker backing star, a flat splash ring, ice shards that bounce on the ground and two frost puffs; a second wave keeps
// the hits coming while the ring flashes once and a spiky frost splat spreads under the area in steps. Linger: frost
// mist sits low and snowflakes drift down; dissipation: the mist and the splat step down and shrink out last.
// The stones are ballistic: thrown up from the target, hidden until past the apex, then falling back; every stone's life
// is exactly its flight time, so it dies on the ground. Elevated rig view. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ice ramp, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

/** Telegraph alpha: in quickly, held, then faded over the last part of the mark's life (no one-frame vanish). */
const markFade = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.03, color, a }, { t: 0.72, color, a }, { t: 0.84, color, a: a * 0.55 },
  { t: 0.94, color, a: a * 0.2 }, { t: 1, color, a: 0 },
];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'flash' | 'streak';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const FLATR = (texture: Tex, order?: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** Thin flat rings are ring meshes filled with a held full-alpha cell of `disc` (radii in metres). */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order?: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order === undefined ? {} : { order }),
});

/** Stone flight: thrown up at V0, pulled back by G, back on the ground after T = 2 V0 / G; visible from HIDE (life share). */
const V0 = 12;
const G = 30;
const T = (2 * V0) / G;
const HIDE = 0.55;
/** Area radius (m). */
const MARK = 1.5;
const DUR = 2.5;
const PH = { telegraph: [0, 0.5], travel: [0.5, 0.8], impact: [0.8, 1.6], linger: [1.6, 2.0], dissipation: [2.0, DUR] } as const;

/** Stones: landing spot on a golden-angle spiral inside the ring, launch time inside its phase, size. Wave one is thrown
 * in the telegraph (lands through the impact phase), wave two in the travel phase (lands at the end of impact). */
type Stone = { x: number; z: number; phase: 'telegraph' | 'travel'; time: number; s: number };
const STONES: Stone[] = (() => {
  const n = 14;
  const times = [0.0, 0.04, 0.1, 0.13, 0.18, 0.24, 0.27, 0.33, 0.38, 0.44, 0.04, 0.1, 0.17, 0.24];
  const sizes = [0.34, 0.28, 0.3, 0.36, 0.26, 0.32, 0.3, 0.27, 0.35, 0.29, 0.32, 0.27, 0.3, 0.34];
  return Array.from({ length: n }, (_, k) => {
    const r = MARK * 0.82 * Math.sqrt((k + 0.6) / n);
    const a = k * 2.39996 + 0.7;
    return { x: r * Math.cos(a), z: r * Math.sin(a), phase: k < 10 ? 'telegraph' : 'travel', time: times[k]!, s: sizes[k]! } as Stone;
  });
})();

/** A stone appears past the apex with a quick grow (no one-frame pop), then falls. */
const STONE_SIZE: [number, number][] = [[0, 0], [HIDE - 0.01, 0], [HIDE, 0.4], [HIDE + 0.06, 1.15], [HIDE + 0.12, 1], [1, 1]];

const SHATTER = ['splash_ring', 'mist_puff', 'shards', 'hit_flash_back', 'hit_flash'];

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    frost_splat: bandsAt([[0, p[2], 0.55], [0.55, p[2], 0.38], [0.78, p[1], 0.24], [0.92, p[1], 0.1]]),
    mark_edge_back: markFade(p[1], 0.85),
    mark_edge: markFade(p[3], 1),
    mark_sweep: bandsAt([[0, p[2], 0.6], [0.15, p[3], 1], [0.75, p[2], 0.7]]),
    hit_ring_back: bandsAt([[0, p[1], 1], [0.5, p[1], 0.6], [0.8, p[1], 0.3]]),
    hit_ring: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.7], [0.82, p[2], 0.35]]),
    splash_ring: bandsAt([[0, p[3], 1], [0.4, p[2], 0.85], [0.72, p[1], 0.45]]),
    mist_puff: bandsAt([[0, p[3], 1], [0.35, p[2], 0.95], [0.7, p[2], 0.55]]),
    shards: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
    hit_flash_back: bandsAt([[0, p[1], 1], [0.5, p[2], 1]]),
    hit_flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
    mist: bandsAt([[0, p[2], 0.9], [0.45, p[2], 0.7], [0.75, p[1], 0.45]]),
    snow_seed: HIDDEN,
    snow: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[3], 0.6]]),
  };
  STONES.forEach((_, k) => {
    g[`stone${k}_trail`] = bandsAt([[0, p[2], 0], [HIDE, p[2], 1]]);
    g[`stone${k}_ol`] = bandsAt([[0, p[1], 0], [HIDE, p[1], 1]]);
    g[`stone${k}`] = bandsAt([[0, p[3], 0], [HIDE, p[3], 1]]);
    g[`stone${k}_glint`] = bandsAt([[0, p[4], 0], [HIDE, p[4], 1]]);
  });
  return g;
};
const BASE = look(ICE);

const stones = (): Emitter[] => STONES.flatMap((st, k) => {
  const base = {
    phase: st.phase, lifetime: T, bursts: [{ time: st.time, count: 1 }], gravity: G,
    velocity: [st.x / T, V0, st.z / T] as [number, number, number], sizeOverLifetime: STONE_SIZE,
  };
  return [
    // Speed streak: head at the stone, tail up the fall line.
    em({ id: `stone${k}_trail`, ...base, size: st.s * 0.75, render: { mode: 'stretched' as const, stretch: 0.075, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order: 1 } }),
    em({ id: `stone${k}_ol`, ...base, size: st.s + 0.09, rotation: k * 37, render: R('disc', 2) }),
    em({ id: `stone${k}`, ...base, size: st.s, rotation: k * 37, subEmitters: SHATTER.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc', 3) }),
    em({ id: `stone${k}_glint`, ...base, size: st.s * 0.62, rotation: k * 23, render: R('star', 4) }),
  ];
});

const emitters: Emitter[] = [
  // ---- Ground: frost splat under everything, spreading in steps as the stones land.
  em({
    id: 'frost_splat', phase: 'impact', lifetime: DUR - PH.impact[0], size: MARK * 2.1, rotation: 15,
    sizeOverLifetime: [[0, 0.3], [0.05, 0.55], [0.2, 0.62], [0.25, 0.85], [0.42, 0.9], [0.47, 1.04], [0.55, 1], [0.8, 0.95], [1, 0.6]],
    render: FLATR('flash', -2),
  }),
  // ---- Telegraph: dark-backed ice edge ring with a scale pop, sweeps closing in from the edge.
  em({
    id: 'mark_edge_back', phase: 'telegraph', lifetime: 1.8, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.04, 1.12], [0.08, 0.96], [0.11, 1], [1, 1]],
    render: flatRing(MARK * 0.955, MARK * 1.035, -1),
  }),
  em({
    id: 'mark_edge', phase: 'telegraph', lifetime: 1.8, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.04, 1.12], [0.08, 0.96], [0.11, 1], [1, 1]],
    render: flatRing(MARK * 0.97, MARK * 1.02, -1),
  }),
  em({
    id: 'mark_sweep', phase: 'telegraph', lifetime: 0.4, size: 1, textureSheet: SOLID, maxParticles: 3,
    bursts: [0.05, 0.22, 0.39].map((time) => ({ time, count: 1 })),
    sizeOverLifetime: [[0, 1], [0.5, 0.55], [1, 0.08]],
    render: flatRing(MARK * 0.9, MARK * 0.95, -1),
  }),
  // Impact: the edge ring flashes once as the first stone lands.
  em({
    id: 'hit_ring_back', phase: 'impact', lifetime: 0.34, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.96], [0.3, 1.06], [1, 1.1]],
    render: flatRing(MARK * 0.955, MARK * 1.06, -1),
  }),
  em({
    id: 'hit_ring', phase: 'impact', lifetime: 0.34, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.96], [0.3, 1.06], [1, 1.1]],
    render: flatRing(MARK * 0.97, MARK * 1.045, -1),
  }),
  // ---- Shatter, fired where each stone dies on the ground.
  em({
    id: 'splash_ring', sub: true, maxParticles: 16, lifetime: 0.28, size: [0.8, 1.0],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1]], render: FLATR('ring_hard'),
  }),
  em({
    id: 'mist_puff', sub: true, maxParticles: 36, lifetime: [0.45, 0.6], size: [0.32, 0.42], speed: [0.5, 0.9], rotation: [0, 360],
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.6, 0],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [0.75, 0.9], [1, 0]], render: R('puff', 5),
  }),
  em({
    id: 'shards', sub: true, maxParticles: 80, lifetime: [0.45, 0.6], size: [0.09, 0.14], speed: [1.4, 2.4], rotation: [0, 360],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 2.6, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.4, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [0.1, 1.2], [0.2, 1], [0.75, 0.9], [1, 0]], render: R('star', 6),
  }),
  em({
    id: 'hit_flash_back', sub: true, maxParticles: 16, lifetime: 0.12, size: [0.78, 0.9], rotation: [0, 45],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], render: R('star', 7),
  }),
  em({
    id: 'hit_flash', sub: true, maxParticles: 16, lifetime: 0.1, size: [0.56, 0.66], rotation: [0, 45],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], render: R('star', 8),
  }),
  // ---- Stones.
  ...stones(),
  // ---- Linger: frost mist low over the area, snowflakes drifting down from above it.
  em({
    id: 'mist', phase: 'linger', maxParticles: 8, lifetime: [0.7, 0.9], size: [0.6, 0.8], speed: [0.15, 0.35], rotation: [0, 360],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'circle', radius: MARK * 0.7 }, velocity: [0, 0.25, 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.08], [0.3, 1], [0.7, 0.9], [1, 0]], render: R('puff', 5),
  }),
  em({
    id: 'snow_seed', phase: 'impact', lifetime: 0.04, size: 0.01, maxParticles: 2, bursts: [{ time: 0.35, count: 1 }],
    velocity: carry([0, 1.7, 0], 0.04), subEmitters: [{ trigger: 'death', emitter: 'snow' }], render: R('disc'),
  }),
  em({
    id: 'snow', sub: true, maxParticles: 16, lifetime: [0.9, 1.25], size: [0.13, 0.18], speed: [0.05, 0.2], rotation: [0, 360],
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: MARK * 0.85 }, velocity: [0, -1.0, 0],
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [0.8, 1], [1, 0]], render: R('star', 6),
  }),
];

export default defineEffect({
  id: 'sky_strike/hail',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'telegraph', start: PH.telegraph[0], end: PH.telegraph[1] },
    { name: 'travel', start: PH.travel[0], end: PH.travel[1] },
    { name: 'impact', start: PH.impact[0], end: PH.impact[1] },
    { name: 'linger', start: PH.linger[0], end: PH.linger[1] },
    { name: 'dissipation', start: PH.dissipation[0], end: PH.dissipation[1] },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? e.colorOverLifetime })),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 22, seconds: 0.6 }] },
});
