// environment_loop/crystals, realistic (ice): a placed cluster of ice crystals that breathes cold light. Five
// hexagonal shards of uneven height and lean grow from one root. Each shard is three nested meshes: a dark blue-teal
// body (denser where its facets turn edge-on, a fresnel falloff, so it reads as thick ice), a cyan inner light seen
// through it (mottled by the noise texture), and a thin near-white rim on the facet edges. Once per loop a slow breath
// of light rises through the cluster, the big shard first and the small ones after it: the inner light and the rims
// swell to a peak, glints run up the facets with a sparkle at the crest, a pale puff of cold air rolls off the root and
// spreads round the base, then everything settles back to rest. The cluster stands in its own mist: a thin bed of cold
// vapour (cool blue, darker than the background on light ground, pale glow on dark) pools round the root at its
// height over a darker frost patch it sits on, and a few wisps hug the base in front of the shards. A few frost motes
// carry through. No dynamic light: its ground pool would sit apart from the root. Idle tier: small, low saturation.
// Seamless loop: the shards and glow are steady copies handed over at the loop wrap, at their rest value on both sides
// of it; the breath is over (and its vapour spilled out) before the wrap; steady layers emit through the seam and the
// intro prewarms them, so frame 1 and frame 12 show the same rest state. Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const flat = (color: string, a: number): Gradient => g([0, color, a], [1, color, a]);

const INTRO = 0.2;
const LOOP_END = 4.2;
const END = 4.4;
const PERIOD = LOOP_END - INTRO;
/** One sim step: copies hand over within it, so a shard never doubles up in a sampled frame. */
const STEP = 0.02;

/** A breath over the loop: rest, a slower rise to the crest at `peak`, a longer fall, rest again (0..1 loop time). */
type Key = [color: string, a: number];
const breath = (rest: Key, mid: Key, crest: Key, peak: number): Gradient =>
  g(
    [0, ...rest],
    [peak - 0.22, ...rest],
    [peak - 0.1, ...mid],
    [peak, ...crest],
    [peak + 0.12, ...mid],
    [peak + 0.3, ...rest],
    [1, ...rest],
  );

/** taxonomy/element.yaml ice ramp, dark to light: #0c2438 #2a6f9c #5ec4e6 #b5ebf7 #f2fcff. Rest, mid and crest keys. */
const BAND_KEYS = {
  body: [['#0e2c44', 0.96], ['#123a56', 0.96], ['#174866', 0.96]],
  core: [['#2a6f9c', 0.5], ['#4fb4dc', 0.8], ['#9fe0f4', 0.95]],
  rim: [['#5ec4e6', 0.4], ['#b5ebf7', 0.75], ['#f2fcff', 1]],
} satisfies Record<string, [Key, Key, Key]>;

/** A shard: tilt `[x, y, z]` in degrees (z leans sideways, x toward the camera), `s` its scale (1 = 1 m tall), `peak`
 * its crest in loop time (the light rises in the big shard first). */
type Shard = { tilt: [number, number, number]; s: number; peak: number };
const SHARDS: Shard[] = [
  { tilt: [4, 0, 5], s: 1.25, peak: 0.44 },
  { tilt: [-12, 30, -18], s: 0.96, peak: 0.48 },
  { tilt: [14, 15, 24], s: 0.84, peak: 0.5 },
  { tilt: [-16, 50, 44], s: 0.58, peak: 0.53 },
  { tilt: [18, -25, -46], s: 0.53, peak: 0.55 },
];
const hex = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 6 });
/** Bands of a shard, back to front; `n` = how many shards (biggest first) carry the band. Every mesh emitter is its own
 * draw call, so only the three big shards carry the inner light and the rim; the two small ones are plain ice. */
const BANDS = [
  { band: 'body' as const, mesh: hex(0.2, 1), texture: 'disc' as const, blend: 'alpha' as const, material: 'ice', order: 0, n: 5 },
  { band: 'core' as const, mesh: hex(0.1, 0.82), texture: 'noise' as const, blend: 'additive' as const, material: undefined, order: 1, n: 3 },
  { band: 'rim' as const, mesh: hex(0.203, 1.01), texture: 'disc' as const, blend: 'additive' as const, material: 'rim', order: 1, n: 3 },
];

const base = { anchor: 'source' as const, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'local' as const };

/** Every shard in every band, for one phase; the loop copy breathes, intro and outro hold the rest value. */
function shards(phase: 'intro' | 'loop' | 'outro'): Emitter[] {
  return BANDS.flatMap(({ band, mesh, texture, blend, material, order, n }) =>
    SHARDS.slice(0, n).map((s, i) => {
      const timing =
        phase === 'intro' ? { loop: false, lifetime: INTRO + STEP, bursts: [{ time: 0, count: 1 }] }
        : phase === 'loop' ? { loop: true, lifetime: PERIOD + STEP, bursts: [{ time: 0, count: 1 }] }
        : { loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] };
      const [rest, mid, crest] = BAND_KEYS[band];
      return {
        ...base, ...timing, id: `${band}_${phase}_${i}`, phase, maxParticles: 2, size: s.s, rotation3d: s.tilt,
        colorOverLifetime: phase === 'loop' ? breath(rest, mid, crest, s.peak) : flat(...rest),
        render: { mode: 'mesh' as const, mesh, texture, blend, intensity: 1, cull: band === 'rim' ? ('back' as const) : ('none' as const), order, ...(material ? { material } : {}) },
      } satisfies Emitter;
    }),
  );
}

/** A steady layer in three copies: intro (a prewarm burst of mixed ages, then the loop rate), loop, outro (keeps the
 * loop rate; what is in flight finishes after it). */
const steady = (e: Emitter, prewarm: Emitter): Emitter[] => [
  prewarm,
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];

// Mist pool: cold vapour lying round the root at its height, so the cluster stands in its own mist. Flat sheets of
// vapour (lying level, warped and noise-edged) are born round the base and creep slowly outwards, thinning. Pale cold
// blue-grey and thin: on a dark ground it glows faintly, on a light one it is a soft blue-grey haze, never a dark patch.
const MIST = g([0, '#7ea6c2', 0], [0.2, '#5f8cae', 0.42], [0.65, '#527ea2', 0.32], [1, '#527c9e', 0]);
const MIST_PRE = g([0, '#5f8cae', 0.4], [0.6, '#527ea2', 0.32], [1, '#527c9e', 0]);
const vapour: Emitter = {
  id: 'vapour', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, rate: 6, bursts: [],
  lifetime: [2.6, 3.4], speed: [0.03, 0.08], size: [0.85, 1.0], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.14 }, space: 'world', velocity: [0, -0.005, 0],
  noise: { strength: 0.04, frequency: 0.7, scrollSpeed: 0.25, octaves: 2 },
  colorOverLifetime: MIST, sizeOverLifetime: [[0, 0.6], [0.5, 1.1], [1, 1.45]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
// Prewarm: a burst of mixed ages already lying round the base by frame 1.
const vapourPre: Emitter = {
  ...vapour, id: 'vapour_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 12 }], lifetime: [0.8, 3.2],
  speed: [0.05, 0.12], sizeOverLifetime: [[0, 1.0], [1, 1.45]], colorOverLifetime: MIST_PRE,
};
/** Veil: thin wisps hugging the base, drawn over the shards, so the mist wraps over the root, not beside it. */
const veil: Emitter = {
  ...vapour, id: 'veil', maxParticles: 24, rate: 9, lifetime: [1.8, 2.4], speed: [0.03, 0.08], size: [0.42, 0.56],
  shape: { type: 'sphere', radius: 0.18 }, velocity: [0, 0.02, 0],
  colorOverLifetime: g([0, '#9cc2da', 0], [0.25, '#5584aa', 0.6], [0.7, '#4a789e', 0.42], [1, '#4a789e', 0]),
  sizeOverLifetime: [[0, 0.7], [1, 1.3]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: 2 },
};
const veilPre: Emitter = { ...veil, id: 'veil_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.6, 2.2] };

/** The spill: one pale breath of cold air at the crest, rolling off the root and spreading level round the base; it
 * thins out and is gone before the wrap. */
const SPILL_AT = 0.47 * PERIOD;
const spill: Emitter = {
  ...vapour, id: 'spill', rate: 0, maxParticles: 10, bursts: [{ time: SPILL_AT, count: 5 }], lifetime: [1.2, 1.6], size: [0.5, 0.65],
  speed: [0.15, 0.3], velocity: [0, -0.02, 0],
  colorOverLifetime: g([0, '#a4cae0', 0], [0.12, '#5e8cb2', 0.45], [0.55, '#5282a8', 0.26], [1, '#5282a8', 0]),
  sizeOverLifetime: [[0, 0.5], [0.4, 1.2], [1, 1.8]],
};

/** Frost patch: a cold blue contact patch lying flat under the root (darker than the mist), so the cluster sits on
 * the ground; steady copies handed over at the wrap, like the glow. */
const FROST: Key = ['#1e4866', 0.85];
const frost: Emitter = {
  id: 'frost', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD + STEP, speed: 0, size: 1.05, shape: { type: 'point' }, space: 'local', colorOverLifetime: flat(...FROST),
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
};

/** Glints: highlights run up the facets. A slow trickle at rest; a cluster at the crest, the sparkle peak. */
const GLINT = g([0, '#f2fcff', 0], [0.25, '#f2fcff', 1], [0.6, '#b5ebf7', 0.7], [1, '#5ec4e6', 0]);
const glints: Emitter = {
  id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 1, bursts: [],
  lifetime: [0.3, 0.42], speed: 0, size: [0.02, 0.03], shape: { type: 'circle', radius: 0.12 }, space: 'local',
  velocity: [0, 1.3, 0], colorOverLifetime: GLINT,
  render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'additive', intensity: 1.5, order: 3 },
};
const sparkle: Emitter = {
  ...glints, id: 'sparkle', rate: 0, maxParticles: 12, lifetime: [0.4, 0.55], size: [0.03, 0.045],
  bursts: [{ time: 0.4 * PERIOD, count: 3 }, { time: 0.45 * PERIOD, count: 4 }, { time: 0.5 * PERIOD, count: 3 }],
  shape: { type: 'circle', radius: 0.15 }, velocity: [0, 1.5, 0],
  render: { ...glints.render, stretch: 0.16, intensity: 2 },
};

/** Glow: soft cold light round the root, breathing with the crystals (steady copies at rest across the wrap). */
const GLOW_REST: Key = ['#2a6f9c', 0.1];
const glow: Emitter = {
  id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD + STEP, speed: 0, size: 0.6, shape: { type: 'point' }, space: 'local',
  colorOverLifetime: breath(GLOW_REST, ['#3f93c0', 0.12], ['#5ec4e6', 0.16], 0.47),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 2 },
};

/** Frost motes: tiny ice flecks lifted by the cold draught, drifting and settling back. */
const motes: Emitter = {
  id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, rate: 3, bursts: [],
  lifetime: [2.2, 3.2], speed: [0.05, 0.15], size: [0.018, 0.028], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
  velocity: [0, 0.2, 0], gravity: 0.12, noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([0, '#e4f6fb', 0], [0.15, '#e4f6fb', 0.9], [0.75, '#b5ebf7', 0.7], [1, '#b5ebf7', 0]),
  // Order 2 with the glow: same texture and blend, one batch.
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 2 },
};
const motesPre: Emitter = { ...motes, id: 'motes_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.4, 3] };
const glintsPre: Emitter = { ...glints, id: 'glints_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }] };

const emitters: Emitter[] = [
  { ...frost, id: 'frost_intro', phase: 'intro', loop: false, lifetime: INTRO + STEP },
  frost,
  { ...frost, id: 'frost_outro', phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
  ...steady(vapour, vapourPre),
  spill,
  { ...glow, id: 'glow_intro', phase: 'intro', loop: false, lifetime: INTRO + STEP, colorOverLifetime: flat(...GLOW_REST) },
  glow,
  { ...glow, id: 'glow_outro', phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }], colorOverLifetime: flat(...GLOW_REST) },
  ...shards('intro'),
  ...shards('loop'),
  ...shards('outro'),
  ...steady(glints, glintsPre),
  sparkle,
  ...steady(motes, motesPre),
  ...steady(veil, veilPre),
];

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
  elements: { ice: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  materials: {
    // Thick ice: faces seen edge-on are denser than faces turned to the camera.
    ice: { nodes: [{ node: 'fresnel', power: 1.2, bias: 0.7 }] },
    // Rim: only the edge-on facets light up, a thin near-white line along the crystal edges.
    rim: { nodes: [{ node: 'fresnel', power: 3, bias: 0 }] },
    // Vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.04, 0.06] }, { node: 'soft', distance: 0.4 }] },
  },
  emitters,
});
