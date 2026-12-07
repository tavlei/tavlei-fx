// splash/wake, toon (water; basic): a V-shaped foam wake behind a moving boat or swimmer, seen from above (rigView
// elevated). Anticipation: the bow foam pops in at the start point with a splash ring. Travel: the bow (a fat white
// foam lobe over a dark blue shell, the brightest value) runs from `from` to `to`; behind it two foam arms open into a V
// (white lobes over dark blue shells, laid along the path and pushed sideways, so the oldest are the widest), a pale
// blue churn fills the middle, ripple rings spread out under it and small blue drops hop off the bow. Impact: the
// boat stops and the bow throws a last ring. Linger and dissipation: the bow settles, the arms keep opening, turn
// blue and shrink away oldest first.
// Alpha-blended flat bands with dark shells under the white foam, so it reads on a light background; no additive
// layers. Arm and churn lobes have fixed size, rotation and velocity, so every shell stays concentric with its lobe.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const p: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const ANT = 0.14;
const TRAVEL = 1.0;
const END = 2.0;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: ANT },
  { name: 'travel', start: ANT, end: ANT + TRAVEL },
  { name: 'impact', start: ANT + TRAVEL, end: ANT + TRAVEL + 0.12 },
  { name: 'linger', start: ANT + TRAVEL + 0.12, end: 1.6 },
  { name: 'dissipation', start: 1.6, end: END },
];

/** Sideways speed of the arms (m/s); with the boat at 2 m/s the V opens at about 28 degrees each side. */
const SIDE = 1.05;
/** Short enough that the V shortens toward the bow (oldest lobes first) while the bow still holds it together. */
const ARM_LIFE = 0.7;
const ARM_RATE = 34;
const ARM_SIZE: [number, number][] = [[0, 0.25], [0.08, 1.2], [0.16, 1], [0.55, 1.05], [0.75, 0.75], [0.9, 0.4], [1, 0]];

const G: Record<string, Gradient> = {
  // Rings: a mid-blue body over a dark blue ring a size up (an outline), both thinning by alpha steps, so they hold on
  // the light ground too.
  ripple_back: bandsAt([[0, p[1], 1], [0.45, p[1], 0.75], [0.75, p[1], 0.45]]),
  ripple: bandsAt([[0, p[3], 1], [0.45, p[2], 0.85], [0.75, p[2], 0.5]]),
  ring_back: bandsAt([[0, p[0], 1], [0.5, p[1], 0.8], [0.75, p[1], 0.45]]),
  churn_back: bandsAt([[0, p[1], 1]]),
  churn: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
  arm_back: bandsAt([[0, p[1], 1]]),
  arm: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.72, p[2], 1]]),
  spray: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  bow_back: bandsAt([[0, p[1], 1]]),
  bow: bandsAt([[0, p[4], 1], [0.82, p[3], 1]]),
  stop_ring: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.5, p[2], 0.8], [0.75, p[2], 0.45]]),
  start_ring: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.5, p[2], 0.8], [0.75, p[2], 0.45]]),
};

const hz = (texture: 'puff' | 'ring_hard', order: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });
const base = { anchor: 'projectile' as const, aim: true, loop: false, speed: 0, shape: { type: 'point' as const }, space: 'world' as const, colorOverLifetime: [] };

/** One wake lobe stream, laid at the bow along the path while it travels. */
const stream = (id: string, o: { side: number; size: number; life: number; rate: number; rot: number; order: number; back?: number }): Emitter => ({
  ...base, id, phase: 'travel', maxParticles: Math.ceil(o.rate * o.life) + 4, lifetime: o.life, size: o.size, rotation: o.rot,
  rate: o.rate, bursts: [], velocity: [-0.12 - (o.back ?? 0), 0, o.side], sizeOverLifetime: ARM_SIZE, render: hz('puff', o.order),
});

/** The bow holds until the last arm lobes go, so the V shrinks into it instead of leaving loose slivers. */
const BOW_LIFE = END - 0.06;
const BOW_SIZE: [number, number][] = [[0, 0.2], [0.03, 1.2], [0.06, 1], [0.58, 1], [0.62, 1.1], [0.68, 1], [0.84, 0.9], [0.93, 0.55], [1, 0]];
/** A ring that grows from small and thins away over 3 frames (never full size for one frame only). */
const RING_SIZE: [number, number][] = [[0, 0.2], [0.3, 0.75], [1, 1.1]];
/** A ring body over a dark ring a size up that frames it on the light ground. */
const ring = (id: string, back: string, o: { phase: PhaseName; life: number; size: number; rate: number; burst: number; curve: [number, number][]; max: number }): Emitter[] => [
  { ...base, id: back, phase: o.phase, maxParticles: o.max, lifetime: o.life, size: o.size * 1.1, rate: o.rate, bursts: [{ time: 0, count: o.burst }],
    sizeOverLifetime: o.curve, render: hz('ring_hard', -2) },
  { ...base, id, phase: o.phase, maxParticles: o.max, lifetime: o.life, size: o.size, rate: o.rate, bursts: [{ time: 0, count: o.burst }],
    sizeOverLifetime: o.curve, render: hz('ring_hard', -1) },
];

const emitters: Emitter[] = [
  // Ground (order -1): ripple rings spread from the path, a start ring when the bow drops in.
  ...ring('ripple', 'ripple_back', { phase: 'travel', life: 0.8, size: 1.3, rate: 7, burst: 1, curve: [[0, 0.25], [0.5, 0.8], [1, 1]], max: 12 }),
  ...ring('start_ring', 'start_ring_back', { phase: 'anticipation', life: 0.7, size: 1.4, rate: 0, burst: 1, curve: RING_SIZE, max: 1 }),
  // The stop: the bow surges as the boat halts and throws one last ring.
  ...ring('stop_ring', 'stop_ring_back', { phase: 'impact', life: 0.55, size: 1.4, rate: 0, burst: 1, curve: RING_SIZE, max: 1 }),
  // Shells (order 0): dark blue lobes under the churn and both arms.
  stream('churn_back', { side: 0, size: 0.5, life: 0.8, rate: 18, rot: 30, order: 0, back: 0.1 }),
  stream('arm_back_l', { side: SIDE, size: 0.42, life: ARM_LIFE, rate: ARM_RATE, rot: 0, order: 0 }),
  stream('arm_back_r', { side: -SIDE, size: 0.42, life: ARM_LIFE, rate: ARM_RATE, rot: 90, order: 0 }),
  // Bodies (order 1): pale churn in the middle, white arm lobes.
  stream('churn', { side: 0, size: 0.38, life: 0.8, rate: 18, rot: 30, order: 1, back: 0.1 }),
  stream('arm_l', { side: SIDE, size: 0.31, life: ARM_LIFE, rate: ARM_RATE, rot: 0, order: 1 }),
  stream('arm_r', { side: -SIDE, size: 0.31, life: ARM_LIFE, rate: ARM_RATE, rot: 90, order: 1 }),
  {
    // Spray: small blue drops hop off the bow and fall back.
    ...base, id: 'spray', phase: 'travel', maxParticles: 20, lifetime: [0.3, 0.4], speed: [0.3, 0.8], size: [0.07, 0.1], rate: 22, bursts: [],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0.5, 1.6, 0], gravity: 9, sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Bow (order 2): one fat white foam lobe that rides the projectile, over its own dark shell.
  {
    ...base, id: 'bow_back', phase: 'anticipation', space: 'local', maxParticles: 1, lifetime: BOW_LIFE + 0.02, size: 0.62, rotation: 20,
    rate: 0, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BOW_SIZE, render: hz('puff', 2),
  },
  {
    ...base, id: 'bow', phase: 'anticipation', space: 'local', maxParticles: 1, lifetime: BOW_LIFE, size: 0.46, rotation: 20,
    rate: 0, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BOW_SIZE, render: hz('puff', 2),
  },
];

const baseId = (id: string) => id.replace(/_[lr]$/, '').replace(/^(start|stop)_ring_back$/, 'ring_back');

export default defineEffect({
  id: 'splash/wake',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'straight' },
  rigView: 'elevated',
  defaultElement: 'water',
  elements: { water: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
});
