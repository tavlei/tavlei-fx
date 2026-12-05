// projectile/lob, toon: a heavy blob lobbed on a high arc from `from` to `to` (damage intensity). Anticipation: the
// blob swells at the hand, an outlined puff that pops past full size. Travel: an outlined lobed blob (puff mask,
// outline under a saturated body and a hot spot) with a trail of flat
// banded puffs left hanging on the arc (cooling to a dull smoke tone toward the tail) and drops flicked off it. Impact
// (its own: a splat, no star and no ring): a fat lobed fireball pops past full size in two bands round a near-white
// core, lobed puffs are flung out sideways and sag, a fountain of drops is thrown up and falls, and a few hot gobs
// fly out low and drop. Linger: dull puffs drifting off. One look, recoloured per element (fire: grey-brown smoke and
// embers; poison: grey-green gas and drips; water: grey-blue foam and droplets).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the blob. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Dull smoke tone per element, light to dark: where the trail and linger puffs cool to (low saturation). */
const DULL: Record<string, readonly [string, string]> = {
  fire: ['#857a72', '#4e4642'],
  poison: ['#8a9478', '#4d5644'],
  water: ['#9fb0bc', '#566874'],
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
    glow: bandsAt([[0, p[2], 0.22]]),
    // Trail puffs: element colour only while fresh, then the dull smoke tone, thinning.
    trail: bandsAt([[0, p[2], 0.9], [0.2, p[1], 0.8], [0.45, d[0], 0.65], [0.75, d[1], 0.4]]),
    linger: bandsAt([[0, d[0], 0.6], [0.45, d[1], 0.45], [0.8, d[1], 0.2]]),
    splat: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]),
    gobs: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    burst_outline: bandsAt([[0, p[0], 1]]),
    burst: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    burst_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    blob_outline: bandsAt([[0, p[0], 1]]),
    blob: bandsAt([[0, p[2], 1]]),
    swell_outline: bandsAt([[0, p[0], 1]]),
    swell: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    drops: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    splash_drops: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    blob_hot: bandsAt([[0, p[4], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the blob, re-spawned every other frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 30, bursts: [],
  maxParticles: 4, lifetime: 0.05, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: soft glow, puffs (trail, linger, splat, blob,
// swell), discs (drops, hot spot); order 1: the impact fireball puffs, then the gobs over them.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 1.0,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Trail: flat banded puffs left hanging on the arc, swelling a little then shrinking away.
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 24,
    lifetime: [0.3, 0.4], speed: [0.05, 0.2], size: [0.26, 0.36], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: puffs drifting up off the splat, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.22, 0.3], speed: [0.2, 0.4], size: [0.24, 0.32], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },

  {
    id: 'splat', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.22, 0.27], speed: [3.6, 4.2], size: [0.3, 0.36], bursts: [{ time: 0, count: 9 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 7, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The blob: an outlined lobed puff (fixed angle, so outline and body match).
    id: 'blob_outline', ...head, size: 0.82, rotation: 15,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'blob', ...head, size: 0.68, rotation: 15,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind-up at the hand: an outlined puff swells past full size and is thrown.
    id: 'swell_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.16, size: 0.95, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.6, 1.15], [0.8, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'swell', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.16, size: 0.8, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.6, 1.15], [0.8, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops flicked off the blob, falling (embers, drips, droplets).
    id: 'drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 10,
    lifetime: [0.22, 0.3], speed: [0.6, 1.1], size: [0.08, 0.11], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', gravity: 7, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Splash: drops thrown up out of the splat, falling.
    id: 'splash_drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.3, 0.4], speed: [2.2, 3.2], size: [0.08, 0.12], bursts: [{ time: 0.01, count: 10 }],
    shape: { type: 'cone', angle: 50, radius: 0.1 }, space: 'world', gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot spot on the blob, off-centre high (a cartoon highlight), steady.
    id: 'blob_hot', ...head, size: 0.24,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: a fat lobed fireball (outline, body, near-white core) popping past full size, then shrinking away.
    id: 'burst_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.22, size: 1.75, rotation: 25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.45, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'burst', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.22, size: 1.5, rotation: 25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.45, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'burst_hot', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.15, size: 0.85, rotation: 70, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Hot gobs flung out low on both sides, dropping fast (no outline: sparks).
    id: 'gobs', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.26, 0.34], speed: [2.6, 3.6], size: [0.1, 0.14], bursts: [{ time: 0.02, count: 7 }],
    shape: { type: 'circle', radius: 0.15 }, space: 'world', velocity: [0, 1.4, 0], gravity: 12, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/lob',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.25,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.7 },
    { name: 'impact', start: 0.7, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.25 },
  ],
  motion: { kind: 'arc', height: 0.9 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
