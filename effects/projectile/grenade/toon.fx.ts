// projectile/grenade, toon: a pineapple frag grenade lobbed from `from` on a high arc onto `to` (damage intensity,
// physical). Anticipation: the pin is pulled: the spoon (a crescent lever) flicks up off the hand, tumbling, with a
// click of sparks. Travel: the grenade tumbles end over end round its fuse: an oval body (stretched disc sprites that
// all hang from the fuse point, so their shared top end is the fuse) with a dark outline, two curved segment grooves
// (nested ovals in alternating bands, the pineapple read), a light cap round the fuse and the dark safety lever
// standing off one side, a dark fuse cap on top with a spitting fuse spark (a re-rolled four-point star and short
// streaks), and sparse lobed smoke puffs left on the arc that swell and fade. Hold (the beat before the bang): it lands
// with a kick of dust, rolls over in three poses while the fuse spits harder. Impact (its own: a frag burst): an
// outlined six-ray flash, a ring of shrapnel streaks flung out fast, a lobed burst in three bands, a lobed dust burst
// and chunky debris thrown up and falling. Linger: dust puffs rising.
// Light-background read: every shape is alpha with the ramp's darkest stop as outline; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Smoke and dust: low-saturation warm greys, dark to light (the outro sits below the hot burst). */
const DUST = ['#3c3834', '#6a645e', '#9a928a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

// The grenade body, as bands that all hang from the fuse point (a stretched sprite keeps its head at the particle):
// [layer, width, length, tilt off the axis (deg), order]. Lengths shrink inward, so each pair of bands leaves a curved
// groove across the lower body, the innermost (a light cap round the fuse) catches the light; the safety lever is a
// tilted thin band standing off one side. A band is never shorter than
// it is wide (a negative stretch would flip it to the far side of the fuse).
const W = 0.34;
const L = 0.54;
const BODY: [layer: string, width: number, length: number, tilt: number, order: number][] = [
  ['g_outline', W + 0.07, L + 0.05, 0, 1],
  ['g_body', W, L, 0, 2],
  ['g_groove1', W * 0.97, L * 0.8, 0, 3],
  ['g_fill1', W * 0.95, L * 0.73, 0, 4],
  ['g_groove2', W * 0.93, L * 0.62, 0, 5],
  ['g_fill2', W * 0.88, L * 0.575, 0, 6],
  ['g_lever_outline', 0.13, L * 0.58, -24, 7],
  ['g_lever', 0.07, L * 0.54, -24, 8],
];

const look = (p: Palette): Record<string, Gradient> => ({
  trail: bandsAt([[0, DUST[2], 0.9], [0.35, DUST[1], 0.75], [0.7, DUST[0], 0.4]]),
  land_dust: bandsAt([[0, DUST[2], 0.95], [0.45, DUST[1], 0.75], [0.8, DUST[0], 0.4]]),
  burst_dust: bandsAt([[0, p[3], 1], [0.15, DUST[2], 0.95], [0.5, DUST[1], 0.8], [0.8, DUST[0], 0.5]]),
  linger: bandsAt([[0, DUST[1], 0.75], [0.45, DUST[0], 0.55], [0.8, DUST[0], 0.28]]),
  debris: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  fuse_streaks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  click: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  shrapnel: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  spoon: bandsAt([[0, p[2], 1]]),
  g_outline: bandsAt([[0, p[0], 1]]),
  g_body: bandsAt([[0, p[2], 1]]),
  g_groove1: bandsAt([[0, p[1], 1]]),
  g_fill1: bandsAt([[0, p[2], 1]]),
  g_groove2: bandsAt([[0, p[1], 1]]),
  g_fill2: bandsAt([[0, p[3], 1]]),
  g_lever_outline: bandsAt([[0, p[0], 1]]),
  g_lever: bandsAt([[0, p[1], 1]]),
  cap: bandsAt([[0, p[0], 1]]),
  fuse: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  burst_outline: bandsAt([[0, p[0], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  burst_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
/** Gradient of an emitter: pose copies `g_body@3` take their layer's gradient. */
const gradOf = (id: string): Gradient => BASE[id.split('@')[0]!]!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the grenade, re-spawned every frame. */
const head = { anchor: 'projectile' as const, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const sprite = (texture: 'disc' | 'crescent' | 'ring_hard' | 'star' | 'flash' | 'puff', order: number): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

const DRIFT = 0.01;
/**
 * One held pose of the grenade: every body band, its axis (fuse end first) at `angle` degrees in the screen plane,
 * shown from `time` (phase-relative) for `life` seconds.
 */
function pose(k: number, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', time: number, life: number, angle: number): Emitter[] {
  return BODY.map(([layer, width, length, tilt, order]) => {
    if (length < width) throw new Error(`grenade band ${layer}: length ${length} < width ${width}`);
    const a = ((angle + tilt) * Math.PI) / 180;
    // The sprite grows back from the particle against its drift: drift away from the body (toward the fuse end).
    const velocity: [number, number, number] = [Math.cos(a) * DRIFT, Math.sin(a) * DRIFT, 0];
    return {
      id: `${layer}@${k}`, phase, anchor, loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1,
      lifetime: life, speed: 0, size: width, shape: { type: 'point' }, space: 'local', velocity, colorOverLifetime: [],
      render: { mode: 'stretched', stretch: (length - width) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, order },
    } satisfies Emitter;
  });
}

const TRAVEL = 0.56; // = travel end 0.7 - start 0.14 // travel phase length (s)
const STEP = TRAVEL / 9;
// Tumble: end over end, forward (clockwise as it flies right), about 1.4 turns over the flight.
const travelPoses = Array.from({ length: 9 }, (_, k) => pose(k, 'travel', 'projectile', k * STEP, STEP + 0.004, 100 - k * 56)).flat();
// Hold: it lands on its side and rolls over in three poses (fuse end swinging over the top).
const HOLD_STEP = 0.2 / 3;
const holdPoses = [170, 120, 75].map((angle, i) => pose(20 + i, 'hold', 'target', i * HOLD_STEP, HOLD_STEP + 0.004, angle)).flat();

// Draw order: order 0 the trail, dust and linger puffs, small discs (debris, streaks); orders 1-8 the grenade bands
// (outline, body, grooves, lever); order 9 the fuse cap, order 10 the fuse spark and click; the impact
// burst on 8-9 and its flash on 10 (the grenade is gone by then).
const fuseCap = (phase: 'travel' | 'hold', anchor: 'projectile' | 'target'): Emitter[] => [
  { id: `cap_${phase}`, phase, ...head, anchor, size: 0.18, render: sprite('disc', 9) },
  {
    // Fuse spark: a four-point star at the fuse, re-rolled every frame (a sputter), bigger while it sits.
    id: `fuse_${phase}`, phase, ...head, anchor, size: phase === 'hold' ? [0.18, 0.28] : [0.1, 0.15], rotation: [0, 90],
    render: sprite('star', 10),
  },
  {
    // Fuse streaks: short sparks spat off the fuse.
    id: `fuse_streaks_${phase}`, phase, anchor, loop: true, rate: phase === 'hold' ? 70 : 40, bursts: [], maxParticles: 10,
    lifetime: [0.08, 0.12], speed: [1.8, 2.8], size: [0.045, 0.06], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', gravity: 4, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const emitters: Emitter[] = [
  {
    // Sparse lobed smoke puffs left on the arc, swelling and fading.
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 16, bursts: [], maxParticles: 16,
    lifetime: [0.55, 0.7], speed: [0, 0.08], size: [0.18, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.02 },
    space: 'world', velocity: [0, 0.25, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 1.8], [1, 1.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Landing: a low kick of dust puffs thrown out sideways where it hits.
    id: 'land_dust', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.22, 0.3], speed: [0.9, 1.3], size: [0.16, 0.22], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 70, radius: 0.08 }, space: 'world', gravity: 2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Frag dust: a lobed burst of dust puffs thrown out round the hit, swelling then shrinking away.
    id: 'burst_dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.32, 0.42], speed: [1.8, 2.4], size: [0.42, 0.52], bursts: [{ time: 0.02, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dust puffs rising off the blast, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.44], speed: [0.15, 0.3], size: [0.4, 0.5], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Chunky debris thrown up out of the blast, falling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.42, 0.55], speed: [2.2, 3.2], size: [0.13, 0.18], bursts: [{ time: 0.02, count: 7 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.1 }, space: 'world', gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: sprite('star', 0),
  },
  {
    // Shrapnel: a ring of fast streaks flung out of the blast (no outline: sparks).
    id: 'shrapnel', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.12, 0.16], speed: [4.2, 5.6], size: [0.06, 0.08], bursts: [{ time: 0, count: 14 }],
    shape: { type: 'circle', radius: 0.05 }, space: 'world', gravity: 3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pin-pull click: a few sparks at the hand.
    id: 'click', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.1, 0.14], speed: [1.6, 2.4], size: [0.14, 0.18], bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.3]],
    render: sprite('star', 10),
  },
  ...travelPoses,
  ...holdPoses,
  ...fuseCap('travel', 'projectile'),
  ...fuseCap('hold', 'target'),
  {
    // The spoon: a crescent lever flicked up and back off the hand, tumbling (a new angle every frame) and falling.
    id: 'spoon', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, speed: 0, lifetime: 0.34, size: 0.26, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [-2.6, 4.2, 0], gravity: 16, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('crescent', 9),
  },
  {
    // Blast: an outlined lobed burst in two bands round a hot heart, popping past full size, then shrinking away.
    id: 'burst_outline', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.2, size: 1.3, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: sprite('puff', 8),
  },
  {
    id: 'burst', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.2, size: 1.12, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: sprite('puff', 8),
  },
  {
    id: 'burst_hot', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.14, size: 0.62, rotation: 75,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: sprite('puff', 9),
  },
  {
    // Frag flash: an outlined six-ray flash at a slant, popping past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.09, size: 1.7, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 10),
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.09, size: 1.4, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 10),
  },
];

/** Each element's gradients keyed by emitter id (pose copies share their layer's gradient). */
const gradientsFor = (g: Record<string, Gradient>) =>
  Object.fromEntries(emitters.map((e) => [e.id, g[e.id.split('@')[0]!.replace(/_(travel|hold)$/, '')]!]));

export default defineEffect({
  id: 'projectile/grenade',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.7 },
    { name: 'hold', start: 0.7, end: 0.9 },
    { name: 'impact', start: 0.9, end: 1.08 },
    { name: 'linger', start: 1.08, end: 1.5 },
  ],
  motion: { kind: 'arc', height: 1.0 },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: gradientsFor(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradOf(e.id.replace(/_(travel|hold)$/, '')) })),
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.16 }] },
});
