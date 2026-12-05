import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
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

/** Shock reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.55;
const ringSize = (r: number) => (2 * r) / 0.9;

/** Mixes a colour `k` of the way toward its own grey (luma): smoke keeps the hue but sits below the ring. */
function grey(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Scales a colour's value by `f` (0..1). */
function shade(hex: string, f: number): string {
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
}

// nova/shockwave, toon: a heavy blast wave rolls out along the ground. Anticipation: a bright ring pulls in to a
// small core (the wind-up). Impact: a one-frame flash (banded disc with a darker rim and a six-ray star), the biggest
// shape of the effect; one wide shock ring snaps out over a dark backing ring and keeps travelling outward, then fades
// in steps. Chips are thrown. A wall of low, desaturated dust puffs is pushed out to the ring edge and outlives the
// ring, then shrinks out in steps. A mid-value crack star stays under it and fades last. Elevated rig view.
const build = (p: Palette): Emitter[] => {
  const smoke = [grey(p[2], 0.55), shade(grey(p[2], 0.6), 0.72)] as const;
  // The wave keeps travelling: fast-in, ease-out, about 1.75x its frame-5 radius by the end of its life.
  const travel: [number, number][] = [[0, 0.15], [0.1, 0.3], [0.23, 0.45], [0.51, 0.72], [0.79, 0.94], [1, 1.05]];
  return [
    em({
      id: 'scorch', phase: 'impact', lifetime: 0.98, size: 2.2, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[1], 0.65], [0.5, p[1], 0.45], [0.78, p[1], 0.25]]),
      // Grows with the wave so it stays inside the ring.
      sizeOverLifetime: [[0, 0.2], [0.08, 0.5], [0.3, 0.8], [0.6, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Wind-up: a bright ring contracts onto a small core.
    em({
      id: 'windup_ring', phase: 'anticipation', lifetime: 0.2, size: 2.2,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'windup_core', phase: 'anticipation', lifetime: 0.2, size: 0.6,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Dust wall: lobed puffs thrown out flat; they land at once and slide out to the ring edge (collision keeps their
    // horizontal speed), hidden until they sit, then grow and shrink out in steps. One flat tint in two bands.
    em({
      id: 'dust', phase: 'impact', lifetime: [0.78, 0.86], size: [0.36, 0.46], speed: [4.4, 5], maxParticles: 20, rotation: [0, 360],
      bursts: [{ time: 0.06, count: 17 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 200,
      collision: { plane: 'ground', bounce: 0, dampen: 0.08, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, smoke[0], 1], [0.55, smoke[1], 1], [0.82, smoke[1], 0.5]]),
      sizeOverLifetime: [[0, 0], [0.2, 0], [0.3, 1], [0.7, 1.25], [0.85, 0.85], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.78, size: ringSize(R) * 1.04,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.72, p[0], 0]]),
      sizeOverLifetime: travel,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Dies in steps over three frames: opaque, then a darker band, then that band at half alpha, then gone (before the dust).
      id: 'ring', phase: 'impact', lifetime: 0.78, size: ringSize(R),
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.72, p[1], 1], [0.86, p[1], 0.7]]),
      sizeOverLifetime: travel,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    // Flash: one frame, the biggest shape of the effect. A darker rim disc, a light disc, a six-ray star.
    em({
      id: 'flash_rim', phase: 'impact', lifetime: 0.1, size: 2.9,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash_disc', phase: 'impact', lifetime: 0.1, size: 1.9,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.8, p[3], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.1, size: 3.6, rotation: [0, 30],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 0.9]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'chips', phase: 'impact', lifetime: [0.45, 0.55], size: [0.1, 0.15], speed: [3, 4.5], maxParticles: 20, rotation: [0, 360],
      bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 2.5, 0], gravity: 12,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[2], 0.6]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'nova/shockwave',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.18, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
});
