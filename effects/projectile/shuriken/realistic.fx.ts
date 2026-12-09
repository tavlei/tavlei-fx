// projectile/shuriken, realistic (damage; physical, ice): a steel throwing star flung flat from `from` onto `to`.
// Anticipation: a pale flick of air off the hand and two or three sparks off the edge. Travel: the star is a solid prop,
// not a glow: a polished four-point steel blade (quad meshes tilted toward the camera: a dark steel body, a near-white
// specular edge on the blades' leading side and a bevel round the hub, turned to a new angle every 0.05 s and grown in
// from the hand) over a faint noise-torn spin-blur disc, and a thin specular glint that flicks along it as it turns into the light. Behind it a
// short tapered streak (thin cool-grey body, hot inner line) and a faint continuous wake ribbon (dust for physical,
// frost mist for ice) that widens and thins out. Physical
// sheds a few hot metal sparks off its points; ice sheds frost glitter. Impact: the star bites the target: a small
// white-hot spark core for two frames over a dense dust or frost kick, sparks (physical) or frost glints (ice) flung off in three uneven jets with
// darker cooling bodies, dark chips or ice shards (textures/procedural/rock_chips.png) that arc down, bounce once and
// shrink away, a small dust or frost puff of the pre-lit plume atlas (smoke_plume.png) that is smaller than the hit and lingers about two seconds,
// and the spent star knocked back off the target, falling, bouncing on the ground and lying there until it fades.
// Each element switches on its own layers; the others keep them at zero alpha. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'physical' | 'ice';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

/** Plume brightness -> dust (physical) or cold slate frost mist (ice): lit tops, shaded undersides, kept dark. */
const DUST: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#847a74', a: 1 },
];
const COLD_SMOKE: Gradient = [
  { t: 0, color: '#1e2a34', a: 1 },
  { t: 0.45, color: '#3a4c5c', a: 1 },
  { t: 1, color: '#6a8296', a: 1 },
];

const ANTIC = 0.12;
const HIT = 0.62;
const FLIGHT = HIT - ANTIC;
const END = 2.0;
/** Wake ribbon length, in seconds of flight behind the star. */
const WAKE = 0.5;

/**
 * The flying star is drawn in short windows, one after another along the flight, each at its own fixed spin angle, so
 * its three layers (specular edge, steel body, bevel) always share the angle: the edge star is turned a few degrees
 * ahead of the body, so only the blades' leading edges catch the light. `scale` grows the first windows in from the
 * hand (no pop at release).
 */
// Window starts (s into the flight), uneven so no sampled render frame falls on a hand-over between two windows.
const STARTS = [0, 0.07, 0.12, 0.17, 0.205, 0.25, 0.3, 0.35, 0.39, 0.44];
const WINDOWS = STARTS.map((at, i) => ({
  at, end: STARTS[i + 1] ?? FLIGHT, angle: (i * 53) % 90, scale: Math.min(1, 0.6 + 0.2 * i),
}));
const windows = (steel: string, edge: string, bevel: string, blur: string): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {};
  WINDOWS.forEach((_, i) => {
    const a = i === 0 ? 0 : 1;
    out[`blur_${i}`] = g([[0, blur, 0.3 * a], [0.3, blur, 0.3], [1, blur, 0.3]]);
    out[`edge_${i}`] = g([[0, edge, a], [0.3, edge, 1], [1, edge, 1]]);
    out[`body_${i}`] = g([[0, steel, a], [0.3, steel, 1], [1, steel, 1]]);
    out[`bevel_${i}`] = g([[0, bevel, a], [0.3, bevel, 1], [1, bevel, 1]]);
  });
  return out;
};

const look = (p: Palette, el: El): Record<string, Gradient> => {
  const phys = el === 'physical';
  const ice = !phys;
  // Polished steel: a dark body (cool grey, or a pale frosted blue-grey for ice), a near-white specular edge on the
  // blades' leading side and a mid-grey bevel round the hub.
  const steel = phys ? '#44484e' : '#3e5868';
  const edge = phys ? '#f4f6f8' : '#f2fafe';
  const bevel = phys ? '#8a8e96' : '#8aa6b8';
  const mist = phys ? '#5a524a' : '#46647a';
  const hot = phys
    ? g([[0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.5, '#f2b060', 1], [1, '#9a4a1c', 0]])
    : g([[0, '#ffffff', 1], [0.2, p[4], 1], [0.6, p[3], 0.9], [1, p[2], 0]]);
  // The alpha bodies under the additive sparks, so the spray keeps a darker warm (or deep blue) body on light ground.
  const body = phys
    ? g([[0, '#b8642a', 1], [0.4, '#7a3814', 1], [1, '#3a1c0c', 0]])
    : g([[0, p[2], 1], [0.4, p[1], 1], [1, p[0], 0]]);
  return {
    flick: g([[0, p[4], 0.7], [1, p[3], 0]]),
    flick_sparks: hot,
    // The wake ribbon: dust (physical) or frost mist (ice), fading in behind the star and thinning out after the hit.
    wake: g([[0, mist, 0], [0.06, mist, phys ? 0.18 : 0.24], [FLIGHT / (FLIGHT + WAKE), mist, phys ? 0.16 : 0.2], [1, mist, 0]]),
    streak: g([[0, '#7a7e84', 0], [0.04, '#7a7e84', 0.3], [0.96, '#7a7e84', 0.3], [1, '#7a7e84', 0]]),
    streak_core: g([[0, p[4], 0], [0.04, p[4], 0.35], [0.96, p[4], 0.35], [1, p[4], 0]]),
    shed_sparks: only(phys, hot),
    shed_glitter: only(ice, g([[0, p[4], 1], [0.5, p[3], 0.9], [1, p[2], 0]])),
    ...windows(steel, edge, bevel, phys ? '#9a9ea6' : '#9ab8c8'),
    // A specular flare along the blade a couple of times in flight, as it turns into the light.
    glint: g([[0, '#ffffff', 0], [0.25, '#ffffff', 0], [0.31, '#ffffff', 1], [0.37, '#ffffff', 0], [0.66, '#ffffff', 0], [0.72, '#ffffff', 0.9], [0.78, '#ffffff', 0], [1, '#ffffff', 0]]),
    hit_rays: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    hit_bloom: phys
      ? g([[0, p[4], 0.9], [0.3, p[3], 0.6], [0.7, p[2], 0.25], [1, p[1], 0]])
      : g([[0, '#ffffff', 0.6], [0.3, p[4], 0.3], [0.7, p[3], 0.1], [1, p[2], 0]]),
    sparks: hot,
    body,
    chips: phys
      ? g([[0, '#d8a070', 1], [0.1, '#7a6c62', 1], [0.85, '#6a5c52', 1], [1, '#6a5c52', 0]])
      : g([[0, '#ffffff', 1], [0.15, '#d8f2fc', 1], [0.85, '#a8d4ec', 0.95], [1, '#a8d4ec', 0]]),
    kick: only(phys, w([[0, 0.95], [0.3, 0.8], [1, 0]])),
    kick_ice: only(ice, w([[0, 0.95], [0.3, 0.8], [1, 0]])),
    puff: only(phys, w([[0, 0], [0.1, 0.9], [0.5, 0.7], [0.8, 0.3], [1, 0]])),
    puff_ice: only(ice, w([[0, 0], [0.1, 0.75], [0.5, 0.55], [0.8, 0.22], [1, 0]])),
    motes: only(ice, g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.9], [0.7, p[3], 0.7], [1, p[2], 0]])),
    spent_edge: g([[0, edge, 1], [0.85, edge, 1], [1, edge, 0]]),
    spent: g([[0, steel, 1], [0.85, steel, 1], [1, steel, 0]]),
    spent_bevel: g([[0, bevel, 1], [0.85, bevel, 1], [1, bevel, 0]]),
  };
};

/** Hit jets: id and velocity (m/s). The star flies +X, so the spray throws back and up off its edge. */
const JETS: [string, Vec3][] = [
  ['sparks', [-2.6, 2.4, 0.3]],
  ['sparks_b', [-1.2, 3.2, -0.5]],
  ['sparks_c', [-2.8, 0.6, 0.7]],
];
const withJets = (l: Record<string, Gradient>) => {
  for (const [id] of JETS) {
    l[id] = l.sparks!;
    l[`${id}_body`] = l.body!;
  }
  delete l.body;
  return l;
};
const ELEMENTS: Record<El, Record<string, Gradient>> = {
  physical: withJets(look(RAMPS.physical, 'physical')),
  ice: withJets(look(RAMPS.ice, 'ice')),
};

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const mesh = (texture: 'star' | 'soft_circle', blend: 'alpha' | 'additive', intensity: number, order: number, material?: string) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture, blend, intensity, cull: 'none' as const, order, ...(material ? { material } : {}) });
const ribbon = (id: string, size: number, len: number, blend: 'alpha' | 'additive', intensity: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', ...once(), maxParticles: 1, lifetime: FLIGHT + len, size, shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [],
  trail: { lifetime: len / (FLIGHT + len), width: [[0, 1], [0.4, 0.55], [1, 0.05]], colorOverTrail: w([[0, 1], [0.5, 0.6], [1, 0]]), minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'streak', blend, intensity },
});
/** Dust or frost mist left on the flight line: one continuous ribbon widening toward its old end (no beads). */
const wakeRibbon: Emitter = {
  id: 'wake', phase: 'travel', anchor: 'projectile', ...once(), maxParticles: 1, lifetime: FLIGHT + WAKE, size: 0.12,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  trail: { lifetime: WAKE / (FLIGHT + WAKE), width: [[0, 0.2], [0.2, 1], [0.6, 1.8], [1, 2.6]], colorOverTrail: w([[0, 0], [0.15, 0.8], [0.6, 0.5], [1, 0]]), minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
};
/** The hit puff (meteor recipe, scaled to a light hit): three plume sprites in staggered bursts, climbing, shearing and
 * thinning for about 1.3 s. */
const puff = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
  bursts: [{ time: 0.04, count: 1 }, { time: 0.16, count: 1 }, { time: 0.36, count: 1 }],
  lifetime: [1.0, 1.4], speed: [0.08, 0.3], size: [0.45, 0.9], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.15 },
  space: 'world', velocity: [-0.25, 0.4, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
  // Each sprite starts at its own point of the plume clip, so no two read as the same clump.
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'fps', fps: 36, startFrame: [0, 14] },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The kick: a dense dust (or frost) burst thrown back off the cut at contact, the hit's dark body for a few frames. */
const kick = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
  lifetime: [0.4, 0.5], speed: [0.2, 0.5], size: [0.56, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
  space: 'world', velocity: [-0.9, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.2]],
  // Starts part-way into the plume clip, so the burst is already full-bodied on its first frames.
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'fps', fps: 70, startFrame: [18, 26] },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The spent star knocked back off the target: it falls, bounces once on the ground and lies there until it fades. */
const spent = (id: string, size: number, texture: 'star', blend: 'alpha' | 'additive', intensity: number, order: number, turn = 0): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once(0.01), lifetime: END - HIT - 0.04, size, rotation3d: [-70, 15, 33 + turn],
  shape: { type: 'point' }, space: 'world', velocity: [-0.7, 1.5, 0.15], gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0 }, colorOverLifetime: [],
  render: mesh(texture, blend, intensity, order),
});

// Draw order: plume wake and puffs (-1); streak ribbons, sparks (0); chips and the star meshes (1-3); glint, flash (4).
const emitters: Emitter[] = [
  wakeRibbon,
  kick('kick', 'dust'),
  kick('kick_ice', 'frost'),
  puff('puff', 'dust'),
  puff('puff_ice', 'frost'),
  // ---- anticipation ----
  {
    // A pale flick of air whipped forward off the hand.
    id: 'flick', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.05), lifetime: 0.09, size: 0.05,
    shape: { type: 'point' }, space: 'local', velocity: [6, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'flick_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.14, 0.24], speed: [1.0, 1.8], size: [0.014, 0.02], bursts: [{ time: 0.07, count: 3 }],
    shape: { type: 'circle', radius: 0.1 }, space: 'world', gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  // ---- travel ----
  ribbon('streak', 0.09, 0.2, 'alpha', 1),
  ribbon('streak_core', 0.025, 0.1, 'additive', 1.3),
  {
    // Physical: hot metal sparks flicked off the spinning points, falling.
    id: 'shed_sparks', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 16,
    lifetime: [0.18, 0.32], speed: [0.8, 1.5], size: [0.014, 0.022], shape: { type: 'circle', radius: 0.18 },
    space: 'world', gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // Ice: frost glitter left on the flight line, sifting down.
    id: 'shed_glitter', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 30,
    lifetime: [0.35, 0.6], speed: [0.05, 0.25], size: [0.014, 0.022], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', gravity: 0.6, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  // The star: a faint spin-blur disc torn by noise, under the polished steel star (windows, see WINDOWS).
  ...WINDOWS.flatMap(({ at, end, angle, scale }, i): Emitter[] => {
    // Each window outlives the next one's start by about a step, so the star never blinks out at a hand-over.
    const life = i === WINDOWS.length - 1 ? FLIGHT - at : end - at + 0.018;
    const win = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, ...once(at), lifetime: life,
      shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
    const rot = (z: number) => ({ rotation3d: [-40, 0, z] as [number, number, number] });
    return [
      { id: `blur_${i}`, ...win, size: 0.62 * scale, ...rot(angle * 3), render: mesh('soft_circle', 'alpha', 1, 1, 'tatter') },
      { id: `edge_${i}`, ...win, size: 0.52 * scale, ...rot(angle + 8), render: mesh('star', 'alpha', 1, 1) },
      { id: `body_${i}`, ...win, size: 0.5 * scale, ...rot(angle), render: mesh('star', 'alpha', 1, 2) },
      { id: `bevel_${i}`, ...win, size: 0.2 * scale, ...rot(angle), render: mesh('star', 'alpha', 1, 3) },
    ];
  }),
  {
    // A thin specular flick along the blade as it turns into the light, twice in flight.
    id: 'glint', phase: 'travel', anchor: 'projectile', aim: true, ...once(), lifetime: FLIGHT, size: 0.03,
    shape: { type: 'point' }, space: 'local', velocity: [0.02, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 12, texture: 'spark', blend: 'additive', intensity: 3, order: 4 },
  },
  // ---- impact ----
  {
    // A ragged hot bloom round the bite (noise-eroded), the burst body for two or three frames.
    id: 'hit_bloom', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.14, 0.22], speed: [0.05, 0.3], size: [0.4, 0.54], rotation: [0, 360], shape: { type: 'sphere', radius: 0.02 },
    space: 'world', velocity: [-0.4, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'bloom', order: 4 },
  },
  {
    // The white-hot spark core where the edge bites, two frames.
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.12, size: 0.32, shape: { type: 'point' },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3.5, order: 4 },
  },
  {
    // Metal-on-metal contact: short torn glare streaks at uneven angles, one or two frames (no symmetric spikes).
    id: 'hit_rays', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.06, 0.13], speed: [1.0, 2.6], size: [0.04, 0.07], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    velocity: [-1.2, 0.5, 0.2], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.1, texture: 'spark', blend: 'additive', intensity: 3, order: 4 },
  },
  // Sparks or frost glints in three uneven jets: additive hot heads over darker alpha bodies, arcing down and skipping.
  ...JETS.flatMap(([id, v], i): Emitter[] => {
    const n = [14, 9, 6][i]!;
    const base = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: n + 2,
      bursts: [{ time: i === 1 ? 0.02 : 0, count: n }], shape: { type: 'sphere' as const, radius: 0.03 }, space: 'world' as const,
      velocity: v, gravity: 9.8, collision: { plane: 'ground' as const, bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [] };
    return [
      { id: `${id}_body`, ...base, lifetime: [0.3, 0.6], speed: [0.4, 1.4], size: [0.022, 0.034],
        render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 } },
      { id, ...base, lifetime: [0.25, 0.5], speed: [0.4, 1.4], size: [0.016, 0.026],
        render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4 } },
    ];
  }),
  {
    // Dark lit chips (physical) or ice shards (ice) knocked off the target: arc down, bounce once, shrink away.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9, bursts: [{ time: 0.01, count: 7 }],
    lifetime: [0.9, 1.2], speed: [0.6, 1.4], size: [0.05, 0.08], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-0.9, 1.6, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Ice: frost motes sifting down through the mist after the hit.
    id: 'motes', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0.08, count: 8 }, { time: 0.35, count: 5 }],
    lifetime: [0.9, 1.3], speed: [0.1, 0.4], size: [0.016, 0.026], shape: { type: 'sphere', radius: 0.25 }, space: 'world',
    velocity: [-0.1, -0.15, 0], noise: { strength: 0.15, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
  spent('spent_edge', 0.44, 'star', 'alpha', 1, 1, 8),
  spent('spent', 0.42, 'star', 'alpha', 1, 2),
  spent('spent_bevel', 0.17, 'star', 'alpha', 1, 3),
];

export default defineEffect({
  id: 'projectile/shuriken',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: HIT },
    { name: 'impact', start: HIT, end: 1.0 },
    { name: 'linger', start: 1.0, end: END },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // The blur disc: a soft disc warped and eroded by noise into a torn, flickering edge (never a clean ring).
    tatter: { nodes: [
      { node: 'distortion', strength: 0.35, scale: 1.6, scroll: [0, 0] },
      { node: 'noise', scale: 1.8, scroll: [0, 0], octaves: 3, seed: 3 },
      { node: 'dissolve', from: 0.1, to: 0.1, edge: 0.25, edgeColor: '#1a1410' },
    ] },
    // The wake ribbon: a soft warp with no erosion, so it reads as one thin continuous wisp.
    wisp: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.8, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
    bloom: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.6, scroll: [0, 0], octaves: 2, seed: 11 },
      { node: 'dissolve', from: 0.15, to: 0.6, edge: 0, edgeColor: '#ffffff' },
    ] },
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    frost: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_SMOKE }, { node: 'soft', distance: 0.3 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.physical[e.id]! })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#fff0dc', intensity: [[0, 2], [0.3, 0.6], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
