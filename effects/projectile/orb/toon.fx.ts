// projectile/orb, toon: a fireball (element fire) or frost orb (element ice) flying from `from` to `to` on a low arc.
// Anticipation: an outlined lobed orb swells at the hand past full size. Travel: a hard-edged banded orb (lobed dark
// outline flickering in steps, red rim, lobed orange band, cream and white hot spot pushed forward along travel) with a
// small low glow, leaving a trail of flat banded flame puffs that
// cool and shrink away, and embers flicked off it. Impact: a lobed fireball pops past full size (outline, body,
// near-white core) and shrinks out over three frames, hot streaks fly out and drop, and flat dull smoke puffs, each
// with a dark outline puff, grow under it, rise and shrink away, last to go. Ice swaps the ramp and the smoke tone.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; the only additive
// layer is the small glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
/** Dull smoke tone per element, light to dark (low saturation). */
const DULL: Record<string, readonly [string, string, string]> = {
  fire: ['#857a72', '#5a514c', '#2b2421'],
  ice: ['#a3b4c0', '#6a7c88', '#2c3b46'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const d = DULL[el]!;
  return {
    glow: bandsAt([[0, p[2], 0.06]]),
    trail: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.5, p[1], 1], [0.78, p[0], 1]]),
    smoke_a: bandsAt([[0, d[0], 1], [0.5, d[1], 1]]),
    smoke_b: bandsAt([[0, d[0], 1], [0.5, d[1], 1]]),
    smoke_a_o: bandsAt([[0, d[2], 1]]),
    smoke_b_o: bandsAt([[0, d[2], 1]]),
    embers: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    swell_o: bandsAt([[0, p[0], 1]]),
    swell: bandsAt([[0, p[2], 1]]),
    swell_c: bandsAt([[0, p[4], 1]]),
    orb_o: bandsAt([[0, p[0], 1]]),
    orb_rim: bandsAt([[0, p[1], 1]]),
    orb_band: bandsAt([[0, p[2], 1]]),
    orb_core: bandsAt([[0, p[4], 1]]),
    orb_hot: bandsAt([[0, p[3], 1]]),
    burst_o: bandsAt([[0, p[0], 1]]),
    burst: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    burst_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    burst_fill: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    streaks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the orb, re-spawned every other frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 30, bursts: [],
  maxParticles: 4, lifetime: 0.05, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const disc = (order?: number) => ({ mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const,
  intensity: 1, ...(order === undefined ? {} : { order }) });
const puff = (order?: number) => ({ ...disc(order), texture: 'puff' as const });

/** Wind-up at the hand: [id, size, texture, forward drift m/s]; outline, body, core all pop past full size together.
 * Lobed outline and body (one turn, so the outline rings every lobe); the hot core creeps forward toward the throw. */
const SWELL: [string, number, 'disc' | 'puff', number][] = [['swell_o', 1.08, 'puff', 0], ['swell', 0.9, 'puff', 0], ['swell_c', 0.44, 'disc', 0.4]];
/** The orb bands, back to front: [id, size, texture, rotation, forward drift m/s]. The dark outline and the orange band
 * are lobed puffs re-spawned at a random turn every other frame (a stepped flicker); the red rim sits inside the
 * outline's valleys. The cream and white hot centre drift forward (local +X, travel) over their three-step life, so
 * the hot spot sits ahead of the centre and flickers in steps along travel: no bullseye. */
const ORB: [string, number, 'disc' | 'puff', [number, number] | number, number][] = [
  ['orb_o', 1.12, 'puff', [0, 360], 0], ['orb_rim', 0.84, 'disc', 0, 0], ['orb_band', 0.7, 'puff', [0, 360], 0.8],
  ['orb_hot', 0.5, 'disc', 0, 3], ['orb_core', 0.32, 'disc', 0, 4.6],
];
/** Impact fireball: [id, size, life, rotation]. */
const BURST: [string, number, number, number, 'disc' | 'puff'][] = [['burst_o', 2.0, 0.5, 25, 'puff'], ['burst', 1.76, 0.5, 25, 'puff'],
  ['burst_hot', 0.95, 0.34, 70, 'puff'], ['burst_fill', 0.6, 0.34, 0, 'disc']];
/** burst_fill: a disc in the hot core's colours that plugs the small gaps between the puff's lobes, so the hot core is
 * one solid blob (the gaps read as two eyes and a mouth). */
/** Pops past full size, holds, then shrinks out over its last ~3 frames (no one-frame vanish) while the smoke grows
 * underneath it. */
const BURST_POP: [number, number][] = [[0, 0.45], [0.08, 1.2], [0.3, 1], [0.5, 0.85], [1, 0]];
/** Impact smoke: two groups of flat dull puffs, each with a darker outline puff spawned on its birth (same point,
 * motion, life, size curve and turn, so the shell rings every lobe), rising and shrinking out, last to go. */
const SMOKE_CURVE: [number, number][] = [[0, 0.4], [0.25, 1], [0.7, 0.85], [1, 0]];
const SMOKE: [string, number, number, [number, number, number], number, number][] = [
  // [id, size, life, velocity, rotation, count]
  ['smoke_a', 0.62, 0.72, [-0.22, 0.5, 0], 10, 3],
  ['smoke_b', 0.52, 0.64, [0.24, 0.62, 0], 40, 3],
];

const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 1.5,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  ...SMOKE.flatMap(([id, size, life, velocity, rotation, count]): Emitter[] => {
    const motion = { lifetime: life, velocity, rotation, space: 'world' as const, colorOverLifetime: [], sizeOverLifetime: SMOKE_CURVE };
    return [
      { id: `${id}_o`, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: count, speed: 0, size: size * 1.22,
        bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...motion, render: puff(-1) },
      { id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count, speed: 0, size,
        bursts: [{ time: 0.06, count }], shape: { type: 'circle', radius: 0.3 }, ...motion, render: puff(0),
        subEmitters: [{ trigger: 'birth', emitter: `${id}_o` }] },
    ];
  }),
  {
    // Trail: flat banded flame puffs left hanging on the arc, cooling (cream, orange, red, dark) and shrinking away.
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 24,
    lifetime: [0.4, 0.5], speed: [0.05, 0.2], size: [0.55, 0.66], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.2, 1], [1, 0]],
    render: puff(),
  },
  {
    // Embers flicked off the orb, falling.
    id: 'embers', phase: 'travel', anchor: 'projectile', loop: true, rate: 18, bursts: [], maxParticles: 8,
    lifetime: [0.25, 0.32], speed: [0.6, 1.0], size: [0.09, 0.12], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', gravity: 5, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: disc(),
  },
  ...SWELL.map(([id, size, texture, drift]): Emitter => ({
    id, phase: 'anticipation', anchor: 'source', ...once(), aim: true, rotation: 20, velocity: [drift, 0, 0],
    lifetime: 0.3, size, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.2], [0.8, 1], [1, 0.9]],
    render: { ...disc(), texture },
  })),
  ...ORB.map(([id, size, texture, rotation, drift], i): Emitter => ({ id, ...head, aim: true, size, rotation,
    velocity: [drift, 0, 0],
    render: { ...disc(i + 1), texture } })),
  ...BURST.map(([id, size, life, rot, texture]): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...once(),
    lifetime: life, size, rotation: rot, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: BURST_POP,
    render: { ...puff(1), texture },
  })),
  {
    // Hot streaks thrown out of the burst, arcing down (no outline: sparks). Drawn under the fireball so none crosses
    // the white core; they show once they leave it.
    id: 'streaks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.24, 0.32], speed: [2.8, 3.8], size: [0.1, 0.13], bursts: [{ time: 0.02, count: 9 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
  },
];

export default defineEffect({
  id: 'projectile/orb',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'travel', start: 0.3, end: 1.1 },
    { name: 'impact', start: 1.1, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2 },
  ],
  motion: { kind: 'arc', height: 0.4 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
