// status/levitate, toon (wind; basic): a unit held floating by a soft updraft. Loop: a flat teal-slate shadow lies on
// the ground about a metre below the anchor and breathes on each beat; under the feet a small swirl funnel turns once per
// loop period (code-drawn helix stripes: a dark far wall seen through a teal near wall with thin pale streaks, the
// brightest value), lift rings snap open round its foot and rise and widen with it toward the feet, dust specks and
// crescent wisps drift up round it. Proc (the lift-off): a puff ring snaps out flat along the ground under the body (dark lobed puffs under pale
// ones), a pale ring snaps out past them and a wide shadow shrinks to the loop's size as the unit leaves the ground.
// Ground layers ride unseen carriers (spec/src/bands.ts `carry`), so each ring's bands stay concentric. Small (basic
// tier), the wind ramp held low in saturation with a desaturated slate shadow, hard bands.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of wind, dark to light. */
const P: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];
const SHADOW = '#34484c';
/** Dust: a greyed teal, one value band under the swirl's mid. */
const DUST = ['#a9bfc0', '#6f8a8c', '#3e5658'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const PERIOD = 2.0;
const BEAT = 1.0;
/** The ground under the anchor (local), and where the lift rings start. */
const GROUND = -0.97;
const RING_START = -0.78;
const CARRIER_LIFE = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const flat = (texture: 'disc' | 'ring_hard' | 'puff') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** An unseen carrier that fires `subs` at `y` below the anchor. */
const carrier = (id: string, y: number, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: CARRIER_LIFE, size: 0.01, velocity: carry([0, y, 0], CARRIER_LIFE), colorOverLifetime: flatC(P[2], 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  ...o,
});

/** Swirl stripes: code-drawn 8 x 8 helix flipbooks (tools/textures/procedural/whirl_stripes.py); 64 frames per loop
 * period turn the swirl once per period with no seam. */
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
const turning = { cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD, startFrame: 0 };
/** The swirl funnel: a cone turned upside down (rotation3d 180) so it hangs from just under the anchor, wide under the
 * feet and narrowing to the ground. */
const FUNNEL_TOP = -0.12;
const cone = { procedural: 'cone' as const, radiusBottom: 0.62, radiusTop: 0.14, height: 0.82, segments: 96 };
/** One copy per loop period plus a little overlap, fired by one carrier so the walls stay concentric; `far` draws only the inside of the far wall (front faces culled). */
const funnel = (id: string, kind: 'wide' | 'thin', scale: number, color: string, side: 'near' | 'far'): Emitter => em({
  id, sub: true, lifetime: PERIOD + 0.05, size: scale, textureSheet: turning,
  rotation3d: [180, 0, 0], colorOverLifetime: flatC(color, 1),
  render: { mode: 'mesh', mesh: cone, texture: STRIPES(kind), blend: 'alpha', intensity: 1, cull: side === 'far' ? 'front' : 'back' },
});

/** Shadow breath: wide on the beat's low point, narrow as the unit bobs up; same value at both ends (no seam). */
const BREATH: [number, number][] = [[0, 1], [0.45, 0.82], [1, 1]];
/** Lift ring: snaps open round the funnel's foot, then rises and widens with it, outside its wall. */
const LIFT: [number, number][] = [[0, 0.3], [0.12, 0.8], [1, 1.12]];

/** Speck: pops in, holds, shrinks out in steps. */
const SPECK: [number, number][] = [[0, 0.4], [0.12, 1.35], [0.28, 1], [0.7, 0.8], [0.71, 0.55], [0.9, 0.45], [0.91, 0]];

// Draw order (one order, emitter order): ground shadows and proc puffs first, then the funnel, rings and specks.
const emitters: Emitter[] = [
  // Loop: the ground shadow, one copy per beat that lives exactly one beat.
  carrier('shadow_carrier', GROUND, ['shadow'], { phase: 'loop', loop: true, rate: 1 / BEAT, bursts: [] }),
  em({ id: 'shadow', sub: true, lifetime: BEAT, size: 1.25, colorOverLifetime: flatC(SHADOW, 0.55), sizeOverLifetime: BREATH, render: flat('disc') }),
  // Proc: the launch shadow, wide at take-off, shrinking under the loop shadow as the unit leaves the ground; the puff
  // ring (dark lobes under pale ones) and a pale ring snapping out along the ground.
  carrier('launch_carrier', GROUND + 0.02, ['launch_shadow', 'snap_ring_back', 'snap_ring', 'puffs_back', 'puffs'], { phase: 'proc' }),
  em({
    id: 'launch_shadow', sub: true, lifetime: 0.6, size: 1.9,
    colorOverLifetime: bandsAt([[0, SHADOW, 0.45], [0.45, SHADOW, 0.28], [0.75, SHADOW, 0.14]]),
    sizeOverLifetime: [[0, 1], [1, 0.62]], render: flat('disc'),
  }),
  em({
    id: 'snap_ring_back', sub: true, lifetime: 0.6, size: 2.6,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.45, P[1], 0.85], [0.75, P[1], 0.65]]),
    sizeOverLifetime: [[0, 0.25], [0.15, 0.8], [0.55, 1], [0.56, 0.96], [1, 1.04]], render: flat('ring_hard'),
  }),
  em({
    id: 'snap_ring', sub: true, lifetime: 0.52, size: 2.48,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.2, P[3], 1], [0.5, P[2], 0.6], [0.78, P[2], 0.25]]),
    sizeOverLifetime: [[0, 0.25], [0.17, 0.8], [0.63, 1], [0.64, 0.96], [1, 1.04]], render: flat('ring_hard'),
  }),
  // The puff ring: eight lobed puffs pushed out flat along the ground, a dark band under each pale one, shrinking out
  // in steps (staggered lifetimes so they leave over a few frames).
  em({
    id: 'puffs_back', sub: true, lifetime: [0.6, 0.9], size: 0.46, maxParticles: 10, bursts: [{ time: 0, count: 8 }],
    speed: [0.7, 0.95], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.15, 0], rotation: [0, 360], collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, DUST[2], 1], [0.7, DUST[2], 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.1, 1.35], [0.22, 1], [0.45, 0.92], [0.46, 0.72], [0.66, 0.64], [0.67, 0.45], [0.86, 0.4], [0.87, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'puffs', sub: true, lifetime: [0.6, 0.9], size: 0.38, maxParticles: 10, bursts: [{ time: 0, count: 8 }],
    speed: [0.7, 0.95], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.15, 0], rotation: [0, 360], collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.25, DUST[0], 1], [0.5, DUST[1], 1], [0.7, DUST[1], 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.1, 1.35], [0.22, 1], [0.45, 0.92], [0.46, 0.72], [0.66, 0.64], [0.67, 0.45], [0.86, 0.4], [0.87, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Loop: the swirl funnel under the feet, turning once per loop period.
  carrier('swirl_carrier', FUNNEL_TOP, ['swirl_far', 'swirl', 'swirl_streak', 'swirl_rim'], { phase: 'loop', loop: true }),
  funnel('swirl_far', 'wide', 0.97, '#2f6064', 'far'),
  funnel('swirl', 'wide', 1, P[1], 'near'),
  funnel('swirl_streak', 'thin', 1.015, P[4], 'near'),
  // A flat teal band capping the funnel's open top, so the helix bands end on it instead of in cut slivers.
  em({
    id: 'swirl_rim', sub: true, lifetime: PERIOD + 0.05, size: 1, colorOverLifetime: flatC(P[1], 1),
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.57, outer: 0.66, segments: 96 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  // Loop: lift rings pop in at the funnel's foot and rise toward the feet, four per loop period; both bands ride one carrier.
  carrier('ring_carrier', RING_START, ['lift_ring_back', 'lift_ring'], { phase: 'loop', loop: true, rate: 2 / BEAT, maxParticles: 3, bursts: [] }),
  em({
    id: 'lift_ring_back', sub: true, lifetime: 0.6, size: 1.3, maxParticles: 3, velocity: [0, 0.95, 0],
    colorOverLifetime: bandsAt([[0, P[0], 1], [0.66, P[0], 0.6], [0.84, P[0], 0.25]]),
    sizeOverLifetime: LIFT, render: flat('ring_hard'),
  }),
  em({
    id: 'lift_ring', sub: true, lifetime: 0.6, size: 1.22, maxParticles: 3, velocity: [0, 0.95, 0],
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.35, P[2], 1], [0.66, P[2], 0.6], [0.84, P[2], 0.25]]),
    sizeOverLifetime: LIFT, render: flat('ring_hard'),
  }),
  // Loop: dust specks drifting up round the funnel (no outline): pale, stepping down to teal so they read on both
  // backgrounds, popping in and shrinking out in steps.
  em({
    id: 'specks', phase: 'loop', loop: true, lifetime: [0.8, 1.0], size: [0.09, 0.12], maxParticles: 14, rate: 9,
    bursts: [{ time: 0, count: 4 }], speed: [0.15, 0.3], shape: { type: 'sphere', radius: 0.6 }, velocity: [0, 0.55, 0],
    noise: { strength: 0.4, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.35, P[2], 1], [0.65, P[1], 1]]),
    sizeOverLifetime: SPECK, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Loop: lingering wind wisps, crescents curling up round the funnel and thinning out in steps.
  em({
    id: 'wisps', phase: 'loop', loop: true, lifetime: [0.9, 1.1], size: [0.3, 0.38], maxParticles: 6, rate: 3,
    bursts: [{ time: 0, count: 2 }], speed: [0.1, 0.2], shape: { type: 'sphere', radius: 0.7 }, velocity: [0, 0.35, 0],
    rotation: [0, 360], colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 1], [0.7, P[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.3], [0.26, 1], [0.6, 0.9], [0.61, 0.7], [0.82, 0.6], [0.83, 0.4], [0.95, 0.35], [0.96, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'status/levitate',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: PERIOD,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: PERIOD },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: { wind: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
