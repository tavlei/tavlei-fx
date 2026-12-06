// explosion/plasma, toon, tech: a plasma charge goes off. Anticipation: a small banded orb on the ground pulses twice
// (squash, then a bigger swell) while sparks fizz into it. Impact: a two-frame white flash, a round plasma ball in four
// hard bands (navy rim, blue, cyan, a near-white core that collapses first) that pops past full size and wobbles on
// twos, a hard shock ring flat on the ground and a thin vertical ring, tapered arc streaks and square bits thrown out.
// Hold and linger: the ball breaks into lobed cyan puffs, dark navy smoke rolls up and outlives everything, a few bits
// glitch (blink on twos) and a burnt ring decal fades last. Elevated rig view. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of tech, dark to light. */
const TECH: Palette = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'];
/** Smoke: two flat, dark, desaturated navy bands, below the ball in value and saturation. */
const SMOKE = ['#2c4a66', '#1c3349'] as const;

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

/** One band of the plasma ball: a hard disc that pops past full size, wobbles on twos and shrinks; inner bands die first. */
const ball = (id: string, size: number, life: number, color: string, texture: 'disc' | 'puff' = 'disc'): Emitter => em({
  id, phase: 'impact', lifetime: life, size, maxParticles: 2, velocity: [0, 0.6, 0], space: 'world', rotation: [0, 360],
  colorOverLifetime: bandsAt([[0, color, 1]]),
  sizeOverLifetime: [[0, 0.3], [0.1, 1.25], [0.2, 0.95], [0.3, 1.05], [0.4, 0.95], [0.5, 1], [0.8, 0.7], [1, 0.2]],
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 },
});

const layers = (p: Palette): Emitter[] => [
  // Burnt ring decal on the ground, fades last.
  em({
    id: 'scorch', phase: 'impact', lifetime: 1.6, size: 2.6,
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.06, p[0], 0.6], [0.5, p[0], 0.4], [0.8, p[0], 0.15]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Anticipation: the charge pulses twice, sparks fizz in.
  em({
    id: 'charge', phase: 'anticipation', lifetime: 0.28, size: 0.6, velocity: [0, 0, 0],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.35, p[2], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 0.7], [0.45, 0.5], [0.85, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fizz', phase: 'anticipation', lifetime: [0.16, 0.22], size: [0.06, 0.09], speed: -3, maxParticles: 16,
    bursts: [{ time: 0, count: 6 }, { time: 0.1, count: 6 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Smoke: dark navy lobed puffs, hidden inside the ball at first, then rolling up and outliving everything.
  em({
    id: 'smoke', phase: 'impact', lifetime: [1.2, 1.5], size: [1.2, 1.5], maxParticles: 5, speed: [0.3, 0.6], rotation: [0, 360],
    bursts: [{ time: 0.1, count: 4 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 1, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 1], [0.55, SMOKE[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 0.5], [0.4, 0.9], [0.7, 1.25], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Plasma puffs: the ball breaks into lobed cyan clumps that rise and darken to blue.
  em({
    id: 'plasma_puffs', phase: 'impact', lifetime: [0.55, 0.7], size: [0.6, 0.8], maxParticles: 8, speed: [0.8, 1.4], rotation: [0, 360],
    bursts: [{ time: 0.12, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1.2, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Shock: a hard ring flat on the ground and a thin vertical ring facing the camera.
  em({
    id: 'ring', phase: 'impact', lifetime: 0.4, size: 4.2,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 0.1], [0.3, 0.8], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_v', phase: 'impact', lifetime: 0.24, size: 3, velocity: [0, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 0.2], [0.4, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // The plasma ball, four bands from the rim in.
  ball('ball_rim', 2.1, 0.5, p[0], 'puff'),
  ball('ball', 1.85, 0.44, p[1], 'puff'),
  ball('ball_mid', 1.45, 0.36, p[2]),
  ball('ball_core', 0.95, 0.24, p[4]),
  // Two-frame flash on a dark backing star (reads on a light background too).
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 3.5,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.35, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.09, size: 3,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 0.9]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Arc streaks thrown out fast, tapered.
  em({
    id: 'arcs', phase: 'impact', lifetime: [0.2, 0.32], size: [0.12, 0.16], speed: [5, 7.5], maxParticles: 20,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 2,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Square bits (rotated discs read too round; stars at 45 degrees read as hard diamonds) that bounce on the ground.
  em({
    id: 'bits', phase: 'impact', lifetime: [0.5, 0.7], size: [0.1, 0.15], speed: [2.5, 4], maxParticles: 14, rotation: [45, 45],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'cone', angle: 60, radius: 0.15 }, space: 'world', gravity: 6, velocity: [0, 2, 0],
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.85, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Hold: glitch motes blink on twos over the smoke.
  em({
    id: 'glitch', phase: 'hold', lifetime: 1 / 12 + 0.01, size: [0.08, 0.14], maxParticles: 12, rate: 40, loop: true,
    bursts: [], shape: { type: 'sphere', radius: 0.9 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

/** Draw order (render.order): the lobed ball bands, then the flash and the bits over them; the rest keeps 0. */
const ORDER: Record<string, number> = { ball_rim: 1, ball: 1, ball_mid: 2, ball_core: 3, flash_back: 4, flash: 5, arcs: 5, bits: 5, glitch: 5 };
const build = (p: Palette): Emitter[] =>
  layers(p).map((e) => (ORDER[e.id] ? { ...e, render: { ...e.render, order: ORDER[e.id] } } : e));

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'explosion/plasma',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.28 },
    { name: 'impact', start: 0.28, end: 0.5 },
    { name: 'hold', start: 0.5, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: { tech: { gradients: grads(TECH) } },
  emitters: build(TECH),
  lights: [
    { id: 'blast', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 2.5]], range: 5 },
    { id: 'fade', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2.5], [1, 0]], range: 5 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.2, frequency: 24, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
});
