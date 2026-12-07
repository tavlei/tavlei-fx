// smoke_cloud/signal, toon (fire, neutral; basic): a signal canister on the ground pours a thick coloured column.
// Anticipation: the small slate canister sits on the ground, its cap squashes in, then pops off with a hard flash, a
// few sparks and a thin ground ring (the peak: the brightest frame). Hold: a hot flare hisses at the nozzle and feeds
// a thick column of fat lobed puffs in three flat bands (dark shadow lobes, mid body, light tops) that rise, lean
// downwind and swell; the smoke is the element colour washed toward its grey (lower saturation than the flare).
// Dissipation: the flare dies first, the pour stops, the column keeps rolling up and its lobes shrink away, the
// canister fades last. Alpha-blended flat bands, so it reads on dark and light backgrounds. Numbers are art, tuned by
// eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

/** Basic tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T_POP = 0.36;
const T_POUR_END = 1.9;
const END = 3.4;
/** Canister colours (the same for both elements: a slate can with an element stripe). */
const CAN = { ink: '#232a36', body: '#56657c', lid: '#8e9cb0' };

const gradients = (p: Palette, fire: boolean): Record<string, Gradient> => {
  const k = fire ? 0.38 : 0;
  const shade = mute(p[1], k), body = mute(p[2], k + 0.14), top = mute(p[3], k + 0.18);
  return {
    can_ink: bandsAt([[0, CAN.ink, 1], [0.78, CAN.ink, 0.7], [0.9, CAN.ink, 0.35]]),
    can_body: bandsAt([[0, CAN.body, 1], [0.78, CAN.body, 0.7], [0.9, CAN.body, 0.35]]),
    can_stripe: bandsAt([[0, fire ? p[2] : p[3], 1], [0.78, fire ? p[1] : p[2], 0.7], [0.9, fire ? p[1] : p[2], 0.35]]),
    cap_back: bandsAt([[0, p[0], 1]]),
    cap: bandsAt([[0, p[4], 1], [0.78, p[3], 1]]),
    pop_ring: bandsAt([[0, p[3], 1], [0.35, p[2], 0.85], [0.7, p[1], 0.5]]),
    pop_sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    flare: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    shade: bandsAt([[0, shade, 0], [0.04, shade, 0.95], [0.6, shade, 0.8], [0.82, shade, 0.55]]),
    body: bandsAt([[0, body, 0], [0.04, body, 0.95], [0.6, body, 0.8], [0.82, body, 0.55]]),
    tops: bandsAt([[0, top, 0], [0.04, top, 1], [0.55, top, 0.85], [0.8, top, 0.6]]),
    tail_shade: bandsAt([[0, mute(shade, 0.3), 0.85], [0.5, mute(shade, 0.3), 0.65], [0.8, mute(shade, 0.3), 0.4]]),
    tail_body: bandsAt([[0, mute(body, 0.3), 0.85], [0.5, mute(body, 0.3), 0.65], [0.8, mute(body, 0.3), 0.4]]),
    embers: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  };
};

/** Lobed puff: born small at the nozzle, swells as it rolls up, holds, then shrinks away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.25], [0.12, 0.8], [0.7, 1.95], [0.88, 1.8], [1, 0]];
/** Wind: the column leans to +x as it climbs. */
const LEAN = 0.32;

const can = (id: string, size: number, stretch: number, order: number, y: number): Emitter => ({
  // A short upright slab: a stretched disc that drifts down a hair, so its head sits on the ground and it reaches up.
  id, phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
  lifetime: END - 0.02, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, y, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [0.9, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
});

const column = (id: string, size: [number, number], rate: number, up: number, order: number, radius: number): Emitter => ({
  id, phase: 'hold', anchor: 'source', loop: true, maxParticles: 48,
  lifetime: [1.45, 1.6], speed: [0.05, 0.15], size, rate, bursts: [{ time: 0, count: Math.round(rate * 0.18) }],
  shape: { type: 'sphere', radius }, space: 'world', velocity: [LEAN, up, 0], gravity: -0.15, rotation: [0, 360],
  noise: { strength: 0.24, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

/** After the pour: the last lobes roll on up and shrink away. */
const tail = (id: string, size: [number, number], count: number, order: number): Emitter => ({
  id, phase: 'dissipation', anchor: 'source', loop: false, maxParticles: 12,
  lifetime: [1.1, 1.4], speed: [0.05, 0.1], size, rate: 0, bursts: [{ time: 0, count }],
  shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [LEAN, 0.55, 0], rotation: [0, 360],
  noise: { strength: 0.15, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.7, 1.1], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // The canister: dark outline slab, slate body, element stripe, from the first frame to the last.
  can('can_ink', 0.25, 30, -2, -0.01),
  can('can_body', 0.17, 29, -1, -0.01),
  {
    id: 'can_stripe', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: END - 0.02, speed: 0, size: 0.17, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, -0.01, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.9, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 12, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    // Cap pop: dark backing star (reads on light), squash in, then pop.
    id: 'cap_back', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0.22, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.18], [0.62, 1.2], [0.82, 0.75], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'cap', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0.22, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.18], [0.62, 1.2], [0.82, 0.75], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Ground ring off the pop, fading in bands over three frames.
    id: 'pop_ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.75, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -3 },
  },
  {
    // Sparks off the pop: short hard streaks that arc out and fall.
    id: 'pop_sparks', phase: 'impact', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.35, 0.5], speed: [2.2, 3.2], size: [0.07, 0.09], rate: 0, bursts: [{ time: 0, count: 7 }],
    shape: { type: 'cone', angle: 40, radius: 0.04 }, space: 'world', velocity: [0, 0.3, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // The flare at the nozzle: a short hot hissing jet, the brightest value while it pours; dies before the smoke.
    id: 'flare', phase: 'hold', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: [0.14, 0.2], speed: [0.9, 1.3], size: [0.18, 0.23], rate: 60, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'cone', angle: 14, radius: 0.03 }, space: 'world', velocity: [0, 0.35, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  },
  // The column: shadow lobes (wide, behind), body lobes, light tops (front, rising faster so they crown it).
  column('shade', [0.42, 0.5], 10, 1.0, 1, 0.12),
  column('body', [0.36, 0.44], 11, 1.1, 2, 0.1),
  column('tops', [0.24, 0.3], 9, 1.25, 3, 0.08),
  tail('tail_shade', [0.5, 0.58], 4, 1),
  tail('tail_body', [0.42, 0.5], 4, 2),
  {
    // Embers (fire) / clean sparks (neutral) carried up the column now and then.
    id: 'embers', phase: 'hold', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.6, 0.85], speed: [0.2, 0.4], size: [0.06, 0.08], rate: 6, bursts: [],
    shape: { type: 'cone', angle: 20, radius: 0.05 }, space: 'world', velocity: [LEAN, 1.4, 0],
    noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 1 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const EL = { fire: gradients(FIRE, true), neutral: gradients(SLATE, false) };

export default defineEffect({
  id: 'smoke_cloud/signal',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_POP },
    { name: 'impact', start: T_POP, end: T_POP + 0.12 },
    { name: 'hold', start: T_POP + 0.12, end: T_POUR_END },
    { name: 'dissipation', start: T_POUR_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: EL.fire }, neutral: { gradients: EL.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: EL.fire[e.id]! })),
  lights: [
    { id: 'flare', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 1.6], [0.5, 1.2], [0.9, 1.3], [1, 0.2]], range: 1.2 },
  ],
});
