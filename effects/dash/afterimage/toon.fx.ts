import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}

/** Flat mesh fill: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc (see aura/buff). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Four ghosts dropped evenly along the travel (seconds into it): a countable chain, newest brightest. */
const GHOSTS = [0.02, 0.12, 0.22, 0.32];
const LEAN = 22; // degrees the ghost body leans into the dash
const BACK = 14; // degrees the crouching launch ghost leans back
/** Ghost body, all parts hang from the anchor: a dome head on top, a short cape cone widening to the shoulders, a robe flaring to
 * the feet. Together a cloaked figure: head, neck, sloped cape over the shoulders, robe. */
const HEAD = { procedural: 'dome' as const, radius: 0.14, segments: 16 };
const CAPE = { procedural: 'cone' as const, radiusBottom: 0.08, radiusTop: 0.25, height: 0.36, segments: 16 };
const ROBE = { procedural: 'cone' as const, radiusBottom: 0.05, radiusTop: 0.2, height: 0.98, segments: 16 };
/** Outline shells: the same parts about 0.035 m fatter, drawn first in the darkest band (a 2-3 px toon outline). Every
 * visible part needs its own shell: without the cape's, the shoulders stuck out past the outline on one side. */
const HEAD_OUT = { procedural: 'dome' as const, radius: 0.18, segments: 16 };
const CAPE_OUT = { procedural: 'cone' as const, radiusBottom: 0.11, radiusTop: 0.29, height: 0.39, segments: 16 };
const ROBE_OUT = { procedural: 'cone' as const, radiusBottom: 0.08, radiusTop: 0.24, height: 1.02, segments: 16 };
/** Light core: a thin inner robe drawn over the fill (through robe and cape), so every ghost reads dark rim, mid body, light core. */
const ROBE_IN = { procedural: 'cone' as const, radiusBottom: 0.012, radiusTop: 0.055, height: 0.84, segments: 16 };
const HEAD_IN = { procedural: 'dome' as const, radius: 0.075, segments: 16 };
type Mesh = typeof HEAD | typeof CAPE | typeof ROBE | typeof ROBE_IN;

/** One ghost part: opaque world-space copies dropped along the path that cool down and break up (stepped dissolve). */
/** `cull: 'front'` marks the outline shells: only their far faces draw, one draw order under the fill. */
const ghost = (id: string, mesh: Mesh, rotZ: number, o: Partial<Emitter>, cull: 'none' | 'front' = 'none'): Emitter =>
  em({
    id, phase: 'travel', loop: true, lifetime: 0.55, size: 1, maxParticles: 4, rate: 0, bursts: GHOSTS.map((time) => ({ time, count: 1 })),
    textureSheet: FLAT, rotation3d: [0, 0, rotZ],
    sizeOverLifetime: [[0, 1.15], [0.1, 1], [1, 0.9]],
    render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull, material: 'ghost', ...(cull === 'front' ? { order: -1 } : {}) },
    ...o,
  });
const outlineBands = (p: Palette) => bandsAt([[0, p[0], 0.95], [0.22, p[0], 0.75], [0.55, p[0], 0.4]]);
/** Each ghost steps down the element ramp as it ages, so the chain reads newest (light) to oldest (dark, faint). */
/** Neutral has no hue, so its bodies stay one step darker (mid grey) and only the thin core is near-white: no white masses. */
const ghostBands = (p: Palette) => p === NEUTRAL
  ? bandsAt([[0, p[2], 1], [0.08, p[1], 1], [0.4, p[1], 0.75], [0.7, p[1], 0.45]])
  : bandsAt([[0, p[3], 1], [0.05, p[2], 1], [0.3, p[1], 0.9], [0.6, p[1], 0.5]]);
const coreBands = (p: Palette) =>
  bandsAt([[0, p[4], 1], [0.3, p[3], 0.9], [0.6, p[2], 0.5]]);

// dash/afterimage, toon (arcane, neutral): a fast move from `from` to `to` that leaves a chain of fading ghost bodies.
// Anticipation: the body crouches into a back-leaning ghost that charges dark to light, speed lines snap inward
// and a dust kick bursts backward off the ground. Travel: leaning
// ghost figures (dome head, sloped cape, flaring robe, dark outline shell behind) drop along the path every ~0.45 m,
// each flashing light,
// then stepping down the ramp and breaking apart (stepped dissolve), so the newest is brightest and the chain reads
// the direction; thin speed streaks ride with the body, dust puffs skid along the ground.
// Arrival: an upright ghost lands in the brightest flash, a forward dust skid and short sparks. Basic tier: small, low saturation, simple silhouette.
const build = (p: Palette): Emitter[] => [
  // Anticipation: the body crouches into a back-leaning ghost that charges from dark to a light flash, then launches.
  ...([['launch_robe', ROBE, 180 + BACK], ['launch_cape', CAPE, 180 + BACK], ['launch_head', HEAD, BACK]] as const).map(([id, mesh, rot]) =>
    ghost(id, mesh, rot, {
      phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: 0.17, maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.35, p[2], 1], [0.7, p[p === NEUTRAL ? 2 : 3], 1], [0.88, p[2], 0.6]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.88], [0.75, 1.14], [1, 1.05]],
      render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
    })),
  // Inward speed lines (the body gathers itself), aimed along the dash.
  em({
    id: 'gather', phase: 'anticipation', anchor: 'source', aim: true, lifetime: [0.12, 0.15], size: [0.07, 0.09], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.8 }, space: 'local', speed: -5.5,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.45, p[2], 1], [0.8, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Launch dust: puffs dropped to the ground (fast fall, hidden until they land), kicked backward.
  em({
    id: 'kick_dust', phase: 'anticipation', anchor: 'source', lifetime: [0.55, 0.7], size: [0.26, 0.36], maxParticles: 6,
    bursts: [{ time: 0.1, count: 5 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [-1.6, -10, 0], speed: [0.2, 0.6],
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0, dampen: 0.55, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0], [0.18, p[1], 0.45], [0.5, p[1], 0.3], [0.8, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.3], [0.18, 0.5], [0.35, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Ground dust along the path (dropped to the feet, hidden while falling).
  em({
    id: 'path_dust', phase: 'travel', loop: true, lifetime: [0.5, 0.6], size: [0.18, 0.26], maxParticles: 20, rate: 22,
    shape: { type: 'sphere', radius: 0.1 }, velocity: [-0.6, -10, 0], speed: [0.1, 0.4], rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0], [0.2, p[1], 0.4], [0.5, p[1], 0.25], [0.8, p[1], 0.1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 0.5], [0.4, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'land_dust', phase: 'impact', anchor: 'target', lifetime: [0.6, 0.75], size: [0.28, 0.38], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [1.4, -10, 0], speed: [0.2, 0.7],
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0, dampen: 0.55, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0], [0.15, p[1], 0.5], [0.45, p[1], 0.32], [0.75, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 0.5], [0.3, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Travel: the ghost chain (robe first, cape and head over it).
  ghost('robe_out', ROBE_OUT, 180 - LEAN, { colorOverLifetime: outlineBands(p) }, 'front'),
  ghost('cape_out', CAPE_OUT, 180 - LEAN, { colorOverLifetime: outlineBands(p) }, 'front'),
  ghost('head_out', HEAD_OUT, -LEAN, { colorOverLifetime: outlineBands(p) }, 'front'),
  ghost('robe', ROBE, 180 - LEAN, { colorOverLifetime: ghostBands(p) }),
  ghost('cape', CAPE, 180 - LEAN, { colorOverLifetime: ghostBands(p) }),
  ghost('head', HEAD, -LEAN, { colorOverLifetime: ghostBands(p) }),
  ...([['robe_in', ROBE_IN, 180 - LEAN], ['head_in', HEAD_IN, -LEAN]] as const).map(([id, mesh, rot]) =>
    ghost(id, mesh, rot, { colorOverLifetime: coreBands(p), render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', material: 'ghost', order: 1 } })),
  // Arrival: the body lands upright in the brightest flash of the effect, then cools and breaks up like the chain.
  ...([['land_robe_out', ROBE_OUT, 180 - 6], ['land_cape_out', CAPE_OUT, 180 - 6], ['land_head_out', HEAD_OUT, -6]] as const).map(([id, mesh, rot]) =>
    ghost(id, mesh, rot, {
      phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: 0.42, maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.3, p[0], 0.75], [0.6, p[0], 0.4]]),
      sizeOverLifetime: [[0, 1.25], [0.1, 1], [1, 0.92]],
    }, 'front')),
  ...([['land_robe', ROBE, 180 - 6], ['land_cape', CAPE, 180 - 6], ['land_head', HEAD, -6]] as const).map(([id, mesh, rot]) =>
    ghost(id, mesh, rot, {
      phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: 0.42, maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.35, p[1], 0.9], [0.65, p[1], 0.5]]),
      sizeOverLifetime: [[0, 1.25], [0.1, 1], [1, 0.92]],
    })),
  ...([['land_robe_in', ROBE_IN, 180 - 6], ['land_head_in', HEAD_IN, -6]] as const).map(([id, mesh, rot]) =>
    ghost(id, mesh, rot, {
      phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: 0.42, maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[4], 0.9], [0.6, p[3], 0.6]]),
      sizeOverLifetime: [[0, 1.25], [0.1, 1], [1, 0.92]],
      render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', material: 'ghost', order: 1 },
    })),
  // Speed streaks with the body: tails trail behind it.
  em({
    id: 'streaks', phase: 'travel', aim: true, loop: true, lifetime: [0.16, 0.22], size: [0.05, 0.07], maxParticles: 20, rate: 40,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.4 }, space: 'local', velocity: [1, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 0.95], [0.3, p[2], 0.9], [0.65, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.9, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'land_sparks', phase: 'impact', anchor: 'target', lifetime: [0.2, 0.28], size: [0.07, 0.09], maxParticles: 10,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.35 }, speed: [3, 4.5], velocity: [1.2, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[2], 1], [0.65, p[1], 0.9]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'dash/afterimage',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.5 },
    { name: 'impact', start: 0.5, end: 0.58 },
    { name: 'dissipation', start: 0.58, end: 1.1 },
  ],
  motion: { kind: 'straight' },
  materials: {
    ghost: { nodes: [{ node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 1, seed: 4 }, { node: 'dissolve', from: 0, to: 1, edge: 0, edgeColor: '#000000' }] },
  },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: grads(ARCANE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(ARCANE),
});
