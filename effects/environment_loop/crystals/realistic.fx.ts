// environment_loop/crystals, realistic (ice): a placed cluster of ice crystals that breathes cold. Seven hexagonal
// shards of uneven height and lean grow from one root: each is a translucent blue-grey body (denser at its edges, a
// fresnel falloff, so it reads as thick ice, not a flat fill), a mottled frost interior (the noise texture) and a faint
// cold glow down its heart. Cold vapour spills from the root, sinks and creeps outward while it thins; glints slide up
// the facets; a few frost motes drift and settle. Idle tier: small, low saturation, soft silhouette. Seamless loop:
// the shards are steady copies handed over at the loop wrap; vapour, glints and motes emit through the seam at a
// steady rate, the intro prewarms them with a burst of mixed ages and the outro keeps emitting, so frame 1 and frame
// 12 show the same steady state. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const flat = (color: string, a: number): Gradient => g([0, color, a], [1, color, a]);

/** taxonomy/element.yaml ice ramp, dark to light: #0c2438 #2a6f9c #5ec4e6 #b5ebf7 #f2fcff; desaturated for idle. */
const LOOK: Record<string, Gradient> = {
  body: flat('#2c5a78', 0.95),
  frost: flat('#bcdcea', 0.38),
  // Glow: a faint cold light in the heart of the cluster.
  glow: flat('#5ec4e6', 0.13),
  // Vapour: blue-grey, thin; fades in fast and out slowly, never pops.
  vapour: g([0, '#8eb0c2', 0], [0.15, '#8aacbe', 0.17], [0.55, '#84a4b6', 0.12], [1, '#829eb0', 0]),
  // Prewarm vapour: born mid-life (no fade-in), so the first frame already shows the steady state.
  vapour_pre: g([0, '#88aabc', 0.14], [0.5, '#84a4b6', 0.11], [1, '#829eb0', 0]),
  glints: g([0, '#f2fcff', 0], [0.3, '#f2fcff', 1], [0.6, '#b5ebf7', 0.7], [1, '#5ec4e6', 0]),
  motes: g([0, '#e4f6fb', 0], [0.15, '#e4f6fb', 0.95], [0.75, '#b5ebf7', 0.8], [1, '#b5ebf7', 0]),
};

const INTRO = 0.2;
const LOOP_END = 4.2;
const END = 4.4;
const PERIOD = LOOP_END - INTRO;
/** One sim step: copies hand over within it, so a shard never doubles up in a sampled frame. */
const STEP = 0.02;

/** A shard: tilt `[x, y, z]` in degrees (z leans sideways, x toward the camera), `s` its scale (1 = 1 m tall). */
type Shard = { tilt: [number, number, number]; s: number };
const SHARDS: Shard[] = [
  { tilt: [4, 0, 5], s: 1.05 },
  { tilt: [-12, 30, -18], s: 0.8 },
  { tilt: [14, 15, 24], s: 0.7 },
  { tilt: [-16, 50, 44], s: 0.48 },
  { tilt: [18, -25, -46], s: 0.44 },
];
/** Bands of a shard, back to front: [band, mesh, texture, blend, order]. */
const hex = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 6 });
const BANDS: { band: string; mesh: ReturnType<typeof hex>; texture: 'disc' | 'noise'; blend: 'alpha'; material?: string; order: number }[] = [
  { band: 'body', mesh: hex(0.2, 1), texture: 'disc' as const, blend: 'alpha' as const, material: 'ice', order: 0 },
  { band: 'frost', mesh: hex(0.15, 0.9), texture: 'noise' as const, blend: 'alpha' as const, material: undefined, order: 1 },
];

const base = { anchor: 'source' as const, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'local' as const };

/** Every shard in every band, for one phase. */
function shards(phase: 'intro' | 'loop' | 'outro'): Emitter[] {
  return BANDS.flatMap(({ band, mesh, texture, blend, material, order }) =>
    SHARDS.map((s, i) => {
      const timing =
        phase === 'intro' ? { loop: false, lifetime: INTRO + STEP, bursts: [{ time: 0, count: 1 }] }
        : phase === 'loop' ? { loop: true, lifetime: PERIOD + STEP, bursts: [{ time: 0, count: 1 }] }
        : { loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] };
      return {
        ...base, ...timing, id: `${band}_${phase}_${i}`, phase, maxParticles: 2, size: s.s, rotation3d: s.tilt,
        colorOverLifetime: LOOK[band]!,
        render: { mode: 'mesh' as const, mesh, texture, blend, intensity: 1, cull: 'none' as const, order, ...(material ? { material } : {}) },
      } satisfies Emitter;
    }),
  );
}

/** A steady layer in three copies: intro (a prewarm burst of mixed ages, then the loop rate), loop, outro (keeps the
 * loop rate; what is in flight finishes after it). */
const steady = (e: Emitter, prewarm: number): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', bursts: [{ time: 0, count: prewarm }] },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];

const vapour: Emitter = {
  // Cold vapour: spills from the root, sinks a little and creeps outward along it, swelling and thinning.
  id: 'vapour', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, rate: 5, bursts: [],
  lifetime: [2.4, 3.2], speed: [0.1, 0.22], size: [0.8, 1.1], rotation: [0, 360],
  shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, -0.1, 0],
  noise: { strength: 0.12, frequency: 0.7, scrollSpeed: 0.25, octaves: 2 },
  colorOverLifetime: LOOK.vapour!, sizeOverLifetime: [[0, 0.7], [0.5, 1.1], [1, 1.45]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const glints: Emitter = {
  // Glints: a highlight slides up a facet and dies, short and thin.
  id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 2.5, bursts: [],
  lifetime: [0.3, 0.42], speed: 0, size: [0.025, 0.035], shape: { type: 'circle', radius: 0.14 }, space: 'local',
  velocity: [0, 1.3, 0], colorOverLifetime: LOOK.glints!,
  render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'additive', intensity: 1.6, order: 3 },
};
const glow: Emitter = {
  // Glow: a soft cold light around the root of the cluster (steady; copies overlap by a frame at the wrap).
  id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD + STEP, speed: 0, size: 1.4, shape: { type: 'point' }, space: 'local', velocity: [0, 0.0, 0],
  colorOverLifetime: LOOK.glow!,
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 2 },
};
const motes: Emitter = {
  // Frost motes: tiny ice flecks lifted by the cold draught, drifting and settling back.
  id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14, rate: 3.5, bursts: [],
  lifetime: [2.2, 3.2], speed: [0.05, 0.15], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
  velocity: [0, 0.22, 0], gravity: 0.12, noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: LOOK.motes!,
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 3 },
};

const emitters: Emitter[] = [
  // Prewarm: vapour already spread at every stage of its life, dying off as the loop's own vapour takes over.
  { ...vapour, id: 'vapour_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 10 }], lifetime: [0.3, 2.8],
    shape: { type: 'circle', radius: 0.4 }, size: [0.75, 1.1], sizeOverLifetime: [[0, 1], [1, 1.3]], colorOverLifetime: LOOK.vapour_pre! },
  { ...vapour, id: 'vapour_intro', phase: 'intro' },
  vapour,
  { ...vapour, id: 'vapour_outro', phase: 'outro', loop: false },
  { ...glow, id: 'glow_intro', phase: 'intro', loop: false, lifetime: INTRO + STEP },
  glow,
  { ...glow, id: 'glow_outro', phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
  ...shards('intro'),
  ...shards('loop'),
  ...shards('outro'),
  ...steady(glints, 1),
  ...steady(motes, 9),
];

/** Colour per emitter id: the band or layer name before the phase. */
const key = (id: string) => id.replace(/_(intro|loop|outro)(_\d+)?$/, '');
const gradients = Object.fromEntries(emitters.map((e) => [e.id, LOOK[key(e.id)]!]));

/** Cold glow on the surroundings: a slow, uneven breathing, same value at both ends of the loop. */
const breathe: [number, number][] = [[0, 1.1], [0.18, 1.25], [0.35, 1.05], [0.52, 1.3], [0.7, 1.1], [0.86, 1.2], [1, 1.1]];

export default defineEffect({
  id: 'environment_loop/crystals',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients } },
  materials: {
    // Thick ice: faces seen edge-on are denser than faces turned to the camera.
    ice: { nodes: [{ node: 'fresnel', power: 1.4, bias: 0.38 }] },
    // Vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.04, 0.06] }, { node: 'soft', distance: 0.4 }] },
  },
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: '#bfe2f0', intensity: [[0, 1.1], [1, 1.1]], range: 3 },
    { id: 'glow', anchor: 'source', phase: 'loop', color: '#bfe2f0', intensity: breathe, range: 3 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: '#bfe2f0', intensity: [[0, 1.1], [1, 1.1]], range: 3 },
  ],
});
