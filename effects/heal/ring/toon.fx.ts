import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Low-saturation tiers: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

/** Ring radius (m) around the unit's feet: ring_hard's outer edge sits at 0.9 of the half size. */
const R = 0.9;
const ringSize = (r: number) => (2 * r) / 0.9;

// heal/ring, toon: a heal on a unit. A ring snaps open around the feet (overshoot, settle) over a pale disc, then three
// rings rise up the body one after another, each shrinking as it climbs, and star motes float up. Defensive tier: low
// saturation (the element ramp muted toward grey), soft value steps, no white-hot flash. Elevated rig view.
const build = (p: Palette): Emitter[] => [
  // Ground: a light disc flashes for the snap only; then the floor shows through, with one thin light inner band (no
  // muddy fill); the dark value lives only on the outer backing ring. The rings step down in value, then shrink a step
  // and are gone (no alpha blur).
  em({
    id: 'pool', phase: 'impact', lifetime: 0.2, size: ringSize(R) * 0.95,
    colorOverLifetime: bandsAt([[0, p[4], 0.45], [0.5, p[3], 0.25]]),
    sizeOverLifetime: [[0, 0.3], [0.6, 1.08], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'inner', phase: 'impact', lifetime: 1.32, size: ringSize(R) * 0.6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[2], 1], [0.79, p[1], 0.9], [0.88, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.12], [0.2, 1], [0.79, 1], [0.8, 0.9], [0.88, 0.9], [0.89, 0.78], [1, 0.78]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 1.32, size: ringSize(R) * 1.05,
    colorOverLifetime: bandsAt([[0, p[0], 0.7], [0.79, p[0], 0.5], [0.88, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.08], [0.2, 1], [0.79, 1], [0.8, 0.92], [0.88, 0.92], [0.89, 0.82], [1, 0.82]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 1.32, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[2], 1], [0.79, p[1], 0.9], [0.88, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.08], [0.2, 1], [0.79, 1], [0.8, 0.92], [0.88, 0.92], [0.89, 0.82], [1, 0.82]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Rising rings: flat rings that climb the body and shrink as they go.
  // Each rising ring has a dark backing ring (outline) under it, so it reads on light ground.
  em({
    id: 'rise_back', phase: 'hold', lifetime: 0.48, size: ringSize(R) * 1.04, maxParticles: 4, velocity: [0, 3, 0], space: 'world',
    bursts: [{ time: 0, count: 1 }, { time: 0.25, count: 1 }, { time: 0.5, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[0], 0.5], [0.78, p[0], 0.35]]),
    sizeOverLifetime: [[0, 0.7], [0.12, 1.08], [0.24, 1], [0.78, 0.62], [0.79, 0.48], [1, 0.4]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  }),
  em({
    id: 'rise', phase: 'hold', lifetime: 0.48, size: ringSize(R) * 0.97, maxParticles: 4, velocity: [0, 3, 0], space: 'world',
    bursts: [{ time: 0, count: 1 }, { time: 0.25, count: 1 }, { time: 0.5, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.78, p[1], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.12, 1.08], [0.24, 1], [0.78, 0.62], [0.79, 0.48], [1, 0.4]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'motes', phase: 'hold', lifetime: [0.6, 0.9], size: [0.14, 0.2], speed: [0.3, 0.8], maxParticles: 24, rotation: [0, 360],
    bursts: [{ time: 0, count: 8 }, { time: 0.15, count: 6 }, { time: 0.3, count: 6 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 1.5, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.25], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
/** Defensive tier: the element ramp muted 35 % toward grey; the light stop is kept below white. */
const tier = (p: Palette): Palette => muted(p, 0.35);

export default defineEffect({
  id: 'heal/ring',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(tier(p)) }])),
  emitters: build(tier(RAMPS.holy!)),
  rigView: 'elevated',
});
