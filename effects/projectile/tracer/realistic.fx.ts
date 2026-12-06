// projectile/tracer, realistic (basic, physical): a bullet tracer from `from` to `to`. A small white-hot elongated head
// (a velocity-stretched hot sprite, aimed at `to`) rides the flight; behind it one continuous ribbon (FXIR `trail`)
// tapers from the head to nothing: a thin hot inner line over a wider, dimmer amber sheath that also reads on light
// ground. A faint, much longer grey ribbon of disturbed air hangs behind it and thins out. At `to` the round glances off: a short pop,
// a few ricochet sparks flicked back and falling, and a small grey puff that drifts. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Sheath: between the ramp's #6e5a4a and #c88a4a, a heat-tinted amber that holds value on light ground. */
const SHEATH = '#a8784a';
/** Neutral backing: the neutral ramp's #6b6b73, a step darker so it reads on light ground. */
const NEUTRAL_BACK = '#5c5c64';
/** Wake: a darker warm grey, so the thin air wake reads as faint smoke on both light and dark ground. */
const WAKE_GREY = '#3e3934';
/** Impact smoke: a darker warm grey-brown, below the fading streak in value. */
const SMOKE = '#4a4139';
/** Neutral impact smoke: the same value in plain grey. */
const NEUTRAL_SMOKE = '#444347';
/** Top light of the impact smoke: a lighter warm grey. */
const SMOKE_TOP = '#7a7066';
const SMOKE_KEYS = (c: string) => [{ t: 0, color: c, a: 0 }, { t: 0.12, color: c, a: 0.85 }, { t: 0.5, color: c, a: 0.6 }, { t: 1, color: c, a: 0 }];
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;

const START = 0.03;
const HIT = 0.4;
const FLIGHT = HIT - START;
/** Ribbon length in seconds of flight behind the head. */
const TAIL = 0.13;
/** The faint air wake behind the streak, in seconds of flight. */
const WAKE = 0.4;
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

/** One particle rides the head and draws a continuous ribbon of `TAIL` seconds behind it; after the hit the ribbon
 * keeps recording the stopped point and peels away from its tail. Width runs head (0) to tail (1). */
const ribbon = (id: string, size: number, blend: 'alpha' | 'additive', intensity: number, colorOverLifetime: Emitter['colorOverLifetime'],
  order?: number, tail = TAIL, width: [number, number][] = [[0, 0.7], [0.08, 1], [0.5, 0.55], [1, 0]], texture: 'soft_circle' | 'disc' = 'soft_circle'): Emitter => {
  const life = FLIGHT + tail;
  return {
    id, phase: 'travel', anchor: 'projectile', ...once, space: 'local', lifetime: life, size, colorOverLifetime,
    trail: { lifetime: tail / life, width, colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.6, color: '#ffffff', a: 0.6 }, { t: 1, color: '#ffffff', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture, blend, intensity, ...(order === undefined ? {} : { order }) },
  };
};
/** Fade in over the first ~2 frames (a ribbon of a few records folds), hold, fade as it peels off after the hit. */
const fadeKeys = (color: string, a: number, tail = TAIL) => [
  { t: 0, color, a: 0 }, { t: 0.1, color, a }, { t: FLIGHT / (FLIGHT + tail), color, a }, { t: 1, color, a: 0 },
];

const emitters: Emitter[] = [
  // Wake: a faint grey ribbon of disturbed air, much longer than the hot streak, left hanging and thinning out.
  ribbon('wake', 0.12, 'alpha', 1, fadeKeys(WAKE_GREY, 0.7, WAKE), undefined, WAKE, [[0, 0.3], [0.2, 0.8], [1, 1.4]]),
  {
    // Glint: a tiny hot spark where the round leaves the barrel, over the first frames.
    id: 'glint', phase: 'anticipation', anchor: 'source', ...once, space: 'local',
    lifetime: 0.08, size: 0.18,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 1, color: P[3], a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 },
  },
  {
    // Shade: the puff's grey-brown body under the flipbook: a cluster of small soft lumps of different size and speed,
    // so the outline is ragged, not one round blur.
    id: 'puff_shade', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.5, 0.6], speed: [0.05, 0.3], size: [0.22, 0.4], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.07 }, space: 'world', velocity: [0.15, 0.3, 0],
    colorOverLifetime: SMOKE_KEYS(SMOKE),
    sizeOverLifetime: [[0, 0.4], [0.4, 0.9], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Top light: a few lighter lumps riding the top of the puff, so it reads lit from above.
    id: 'puff_top', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.45, 0.55], speed: [0.05, 0.2], size: [0.16, 0.26], bursts: [{ time: 0.02, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0.15, 0.48, 0],
    colorOverLifetime: [{ t: 0, color: SMOKE_TOP, a: 0 }, { t: 0.15, color: SMOKE_TOP, a: 0.55 }, { t: 0.5, color: SMOKE_TOP, a: 0.35 }, { t: 1, color: SMOKE_TOP, a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.4, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Puff: a small grey puff knocked off where it glances, drifting up.
    id: 'puff', phase: 'impact', anchor: 'target', ...once, space: 'world',
    lifetime: 0.6, size: 0.45, velocity: [0.15, 0.35, 0],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.1 }, { t: 0.5, color: '#ffffff', a: 0.05 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.4, 0.9], [1, 1.1]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  // The streak: an amber sheath (alpha, reads on light ground) under a thin hot inner line.
  ribbon('sheath', 0.2, 'alpha', 1, fadeKeys(SHEATH, 1), undefined, TAIL, [[0, 0.5], [0.15, 1], [0.6, 0.5], [1, 0.1]]),
  ribbon('streak', 0.04, 'additive', 2.2, fadeKeys(P[3], 1), 1),
  {
    // Head backing: a warm amber slug (alpha) under the hot head, so the head reads on light ground too.
    id: 'head_back', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 60, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 0.03, speed: 0, size: 0.1, shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0],
    colorOverLifetime: [{ t: 0, color: SHEATH, a: 0.9 }, { t: 1, color: SHEATH, a: 0.9 }],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Head: a small white-hot elongated slug of light aimed along the flight, re-spawned every frame on the head.
    id: 'head', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 60, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 0.03, speed: 0, size: 0.06, shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0],
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 1, color: P[4], a: 1 }],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'additive', intensity: 3, order: 2 },
  },
  {
    // Glow: a soft warm halo around the head, kept small.
    id: 'glow', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [{ time: 0, count: 1 }], maxParticles: 4,
    lifetime: 0.03, speed: 0, size: 0.13, shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0],
    colorOverLifetime: [{ t: 0, color: P[3], a: 0.5 }, { t: 1, color: P[3], a: 0.5 }],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 1 },
  },
  {
    // Ricochet: a few hot sparks flicked back and up off the hit, falling.
    id: 'ricochet', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.14, 0.26], speed: [0.6, 1.6], size: [0.018, 0.028], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [-2.2, 1.8, 0], gravity: 9.8,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.5, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    // Jet: a directional spray of 14 hot streaks off the contact in two bursts, thrown back and up, over two frames.
    id: 'jet', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.1, 0.16], speed: [0.8, 2.4], size: [0.016, 0.026], bursts: [{ time: 0, count: 8 }, { time: 0.07, count: 6 }],
    shape: { type: 'sphere', radius: 0.01 }, space: 'world', velocity: [-2.6, 1.4, 0], gravity: 6,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.4, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.8, order: 2 },
  },
  {
    // Pop backing: a warm smudge (alpha) under the pop, so the glance reads on light ground too.
    id: 'pop_back', phase: 'impact', anchor: 'target', ...once, space: 'local',
    lifetime: 0.12, size: 0.3,
    colorOverLifetime: [{ t: 0, color: SHEATH, a: 0.9 }, { t: 0.5, color: SHEATH, a: 0.5 }, { t: 1, color: SHEATH, a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Pop: a short hot point where it glances, over three frames.
    id: 'pop', phase: 'impact', anchor: 'target', ...once, space: 'local',
    lifetime: 0.1, size: 0.15,
    colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.4, color: P[3], a: 0.6 }, { t: 1, color: P[2], a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/tracer',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: START },
    { name: 'travel', start: START, end: HIT },
    { name: 'impact', start: HIT, end: 0.55 },
    { name: 'linger', start: 0.55, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: {} },
    // neutral (the tint fallback): the backings go to a darker grey so the head and streak hold on light ground.
    neutral: { gradients: {
      sheath: fadeKeys(NEUTRAL_BACK, 1),
      head_back: [{ t: 0, color: NEUTRAL_BACK, a: 0.9 }, { t: 1, color: NEUTRAL_BACK, a: 0.9 }],
      puff_shade: SMOKE_KEYS(NEUTRAL_SMOKE),
      puff_top: [{ t: 0, color: '#76767c', a: 0 }, { t: 0.15, color: '#76767c', a: 0.55 }, { t: 0.5, color: '#76767c', a: 0.35 }, { t: 1, color: '#76767c', a: 0 }],
      pop_back: [{ t: 0, color: NEUTRAL_BACK, a: 0.9 }, { t: 0.5, color: NEUTRAL_BACK, a: 0.5 }, { t: 1, color: NEUTRAL_BACK, a: 0 }],
    } },
  },
  emitters,
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
  },
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 1.6], [0.25, 0.3], [1, 0]], range: 1.2 },
  ],
});
