// vortex/whirlwind, toon (fire, wind): a spinning funnel that holds its place. Intro: the funnel twists up past full
// size and settles; loop: a see-through funnel, one cone standing on the ground (narrow at the foot, wide at the top, no
// joint, so the helices run unbroken), built only of hard-edged wind
// bands: low bands that wrap round and climb it, mid-tone with a thin pale streak each on the near wall and one flat darker
// tone on the inside of the far wall, seen through the gaps, so the two walls turn against each other and the spin
// reads; the bands turn once per loop cycle (no seam). A light lobed dust skirt at its foot,
// flat rings sweeping up it and debris stars drifting up around it; outro: the funnel shrinks into its axis and lets
// off a few greyed puffs. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.5;
/** Swirl stripes: code-drawn 8 x 8 flipbooks (tools/textures/procedural/whirl_stripes.py). A cell wraps the whole cone
 * mesh, so each stripe is a helix; 64 frames per loop cycle turn it once per cycle with no seam. `down` sheets suit the
 * flipped lower cone, so the helices run on across the joint. */
const STRIPES = (w: 'wide' | 'thin', down: boolean) => ({ file: `textures/procedural/whirl_${w}_${down ? 'down' : 'up'}.png` });

const look = (p: Palette): Record<string, Gradient> => ({
  skirt: bandsAt([[0, p[3], 1], [0.55, mix(p[2], GREY), 0.8]]),
  shell: bandsAt([[0, p[1], 1]]),
  mid: bandsAt([[0, p[2], 1]]),
  streak: bandsAt([[0, p[4], 1]]),
  wisps: bandsAt([[0, p[3], 1], [0.7, p[2], 1]]),
  foot: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  rings: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  debris: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  puffs: bandsAt([[0, p[3], 1], [0.6, mix(p[2], GREY), 0.8]]),
  twist_back: bandsAt([[0, p[1], 1]]),
  twist: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  twist_streak: bandsAt([[0, p[4], 1]]),
  sink: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
});

/** Halfway from `a` to `b` in sRGB: dust and smoke stay duller than the funnel. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const GREY = '#7a7680';
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.wind!;

/** The funnel is one cone mesh standing on the ground, narrow at the foot and wide at the top, so its helices run
 * unbroken from foot to rim (no joint). Radii and height in m. */
const cone = { procedural: 'cone' as const, radiusBottom: 0.14, radiusTop: 1, height: 2.4, segments: 128 };
/** Dropped from the placement point (about 1 m up) onto the floor in one step and held there by the ground collision;
 * the first sample of each copy is hidden (size 0) so the drop step never shows. */
const DROP = { velocity: [0, -60, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };
/** The stripe sheets play 64 frames per loop cycle. */
const turning = { cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD, startFrame: 0 };
/** Funnel layers: one particle per loop cycle (plus a few frames of overlap), size 1 so mesh metres are kept. */
const cycle = {
  anchor: 'source' as const, space: 'world' as const, ...DROP, shape: { type: 'point' as const }, loop: true, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05, size: 1,
};
const still: [number, number][] = [[0, 0], [0.008, 0], [0.009, 1], [1, 1]];
/** Funnel layers are see-through bands (no body): `side` 'far' draws only the inside of the far wall (front faces
 * culled), in a darker band, seen through the gaps of the near wall's bands. Hard frame steps (no frame blend). */
const funnel = (id: string, kind: 'wide' | 'thin', scale: number, side: 'near' | 'far' = 'near'): Omit<Emitter, 'colorOverLifetime'> => ({
  id, phase: 'loop', ...cycle, size: scale, sizeOverLifetime: still, textureSheet: turning,
  render: {
    mode: 'mesh', mesh: cone, texture: STRIPES(kind, false), blend: 'alpha', intensity: 1,
    cull: side === 'far' ? 'front' : 'back',
  },
});

// Draw order (one order, emitter order): dust skirt, funnel shell, middle band, streaks, rings, debris on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dust skirt at the foot: dark lobed puffs pushed out along the ground and shrinking out.
    id: 'skirt', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 10, bursts: [{ time: 0, count: 4 }],
    maxParticles: 10, lifetime: [0.6, 0.7], speed: [0.6, 1], size: [0.3, 0.4], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.2 }, velocity: [0, -1.2, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  funnel('shell', 'wide', 0.96, 'far'),
  funnel('mid', 'wide', 1),
  funnel('streak', 'thin', 1.015),
  {
    // Band ends peeling off the lip: crescents thrown up to the rim, shown only round the top of their arc, then
    // shrinking away outward.
    id: 'wisps', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 6, bursts: [{ time: 0, count: 3 }],
    maxParticles: 8, lifetime: 0.8, speed: [1.2, 1.5], size: [0.4, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 6, 0], gravity: 15.5,
    sizeOverLifetime: [[0, 0], [0.42, 0], [0.43, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Foot: short crescents whipped round the tip on the ground, so the base frays instead of ending in a clean cut.
    id: 'foot', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 8, bursts: [{ time: 0, count: 4 }],
    maxParticles: 8, lifetime: [0.4, 0.5], speed: [0.5, 0.8], size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.15 }, velocity: [0, -2.1, 0],
    sizeOverLifetime: [[0, 0], [0.4, 0], [0.41, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Flat rings sweeping up the funnel, widening with it.
    id: 'rings', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 3 / PERIOD * 2, bursts: [],
    maxParticles: 4, lifetime: 0.6, speed: 0, size: 0.5, shape: { type: 'point' }, velocity: [0, 2.2, 0],
    sizeOverLifetime: [[0, 0.6], [0.5, 2.6], [1, 4]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris stars (embers, leaves by tint) drifting up around the funnel.
    id: 'debris', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 16, bursts: [], maxParticles: 16,
    lifetime: [0.6, 0.8], speed: [0.3, 0.6], size: [0.15, 0.2], rotation: [0, 360],
    shape: { type: 'sphere', radius: 1.1 }, velocity: [0, 0.9, 0],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Intro: the funnel twists up out of the ground past full size and settles into the loop funnel.
  ...([['twist_back', 'wide', 0.96, 'far'], ['twist', 'wide', 1, 'near'], ['twist_streak', 'thin', 1.015, 'near']] as const).map(([id, kind, scale, side]) => ({
    ...funnel(id, kind, scale, side), phase: 'intro' as const, loop: false, maxParticles: 1, lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0], [0.05, 0], [0.06, 0.25], [0.6, 1.12], [0.85, 0.97], [1, 1]] as [number, number][],
  })),
  // Outro: the funnel tears into scraps of its middle band and shrinks into its axis.
  {
    ...funnel('sink', 'wide', 1.04), phase: 'outro' as const, loop: false, maxParticles: 1, lifetime: 0.4,
    sizeOverLifetime: [[0, 0], [0.04, 0], [0.05, 1], [0.4, 0.7], [1, 0.12]] as [number, number][],
  },
  {
    // Outro: a few dark puffs where the funnel was.
    id: 'puffs', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.05, count: 5 }],
    maxParticles: 6, lifetime: [0.4, 0.45], speed: [0.4, 0.8], size: [0.42, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 0.5, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'vortex/whirlwind',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
