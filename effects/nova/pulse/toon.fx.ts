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

/** Pulse reach (m): ring_hard's outer edge sits at 0.9 of the half size. */
const R = 1.5;
const ringSize = (r: number) => (2 * r) / 0.9;

/** Mixes a colour `k` of the way toward its own grey (luma): dust keeps the hue but sits below the rings. */
function grey(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Scales a colour's value by `f` (0..1). */
function shade(hex: string, f: number): string {
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
}

// nova/pulse, toon: energy pulses out of the caster in three quick rings that lie flat on the ground. Anticipation: a
// charge core shrinks in. Impact: a one-frame flash (banded disc with a darker rim and a six-ray star), the biggest
// shape of the effect; a fat ring pops out past its reach and settles back (overshoot) over a dark backing ring; two
// more rings follow, each later. Streak sparks fly out; ground dust slides out to the ring edge and outlives the
// rings. A mid-value scorch star under it fades last in steps. Elevated rig view.
const build = (p: Palette): Emitter[] => {
  const dust = [grey(p[2], 0.45), shade(grey(p[2], 0.5), 0.7)] as const;
  const pop: [number, number][] = [[0, 0.1], [0.24, 1.12], [0.42, 0.95], [1, 1]];
  return [
    em({
      id: 'scorch', phase: 'impact', lifetime: 0.82, size: ringSize(R) * 0.62, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[1], 0.75], [0.45, p[1], 0.5], [0.75, p[1], 0.28]]),
      sizeOverLifetime: [[0, 0.1], [0.15, 0.95], [0.3, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Anticipation: the charge core pulls in.
    em({
      id: 'charge', phase: 'anticipation', lifetime: 0.2, size: 1.1,
      colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.4, p[2], 1], [0.75, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 0.35], [1, 0.45]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Rings: dark backing ring under each bright ring, three pulses; each overshoots its reach, then settles.
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.5, size: ringSize(R) * 1.04, maxParticles: 4,
      bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }, { time: 0.28, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.25]]),
      sizeOverLifetime: pop,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.5, size: ringSize(R), maxParticles: 4,
      bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }, { time: 0.28, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.32, p[2], 1], [0.72, p[2], 0.5]]),
      sizeOverLifetime: pop,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    // Ground dust: lobed puffs thrown out flat; they land at once and slide out to the ring edge (collision keeps
    // their horizontal speed), hidden until they sit, then shrink out in steps.
    em({
      id: 'dust', phase: 'impact', lifetime: [0.5, 0.6], size: [0.42, 0.56], speed: [5.6, 6.4], maxParticles: 16, rotation: [0, 360],
      bursts: [{ time: 0.05, count: 12 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 200,
      collision: { plane: 'ground', bounce: 0, dampen: 0.06, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, dust[0], 1], [0.5, dust[1], 1], [0.82, dust[1], 0.55]]),
      sizeOverLifetime: [[0, 0], [0.22, 0], [0.34, 1], [0.7, 1.15], [0.85, 0.8], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'core', phase: 'impact', lifetime: 0.26, size: 0.8,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]),
      sizeOverLifetime: [[0, 1], [0.4, 0.8], [1, 0.3]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Flash: one frame, the biggest shape of the effect. A darker rim disc, a light disc, a six-ray star on top.
    em({
      id: 'flash_rim', phase: 'impact', lifetime: 0.1, size: 2.7,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.7, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.85], [0.3, 1.1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash_disc', phase: 'impact', lifetime: 0.1, size: 2.2,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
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
      id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.09, 0.13], speed: [4.5, 6.5], maxParticles: 24,
      bursts: [{ time: 0, count: 24 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.8, 0],
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'nova/pulse',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.75 },
    { name: 'dissipation', start: 0.75, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
  rigView: 'elevated',
  lights: [{ id: 'pulse_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.2], [1, 0.3]], range: 4 }],
});
