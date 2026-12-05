// impact/parry, realistic (basic; physical, and neutral in cool greys): steel turned aside by steel. Crisp and directional: a sharp "ping" glint
// at the contact (a thin horizontal lens streak over a shorter vertical one, two frames), under them a darker amber shell so the glint keeps its shape on a light ground; then one tight shower of
// long hot streaks thrown up and to the right along the deflected blade, which arc over under gravity and skip on the
// ground; a few short streaks kicked back the other way; a couple of slow cooling embers that drift down last; and a
// barely-there curl of metal smoke. No dust, no chunks, no round glow: the opposite of block's wide, dusty stop.
// No rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  P: readonly [string, string, string, string, string];
  /** Spark cooling, hot to cold. */
  HOT: readonly [string, string, string, string];
  /** Glint colour, pushed by intensity to near-white on a dark ground. */
  GLINT: string;
  /** Shell: a darker tone under the glint and its arms, so the peak keeps its shape on a light ground. */
  SHELL: string;
  /** Smoke greys, light to dark. */
  SMOKE: readonly [string, string, string, string];
};
const PHYSICAL: Look = {
  P: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  // white-hot, pale gold, deep orange, dull red (blackbody, moderate saturation)
  HOT: ['#fff8ec', '#f8d090', '#d8782e', '#8a3a14'],
  GLINT: '#f0b860',
  SHELL: '#5e3418',
  SMOKE: ['#b0a89e', '#a49c92', '#8c847a', '#7a726a'],
};
const NEUTRAL: Look = {
  P: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
  HOT: ['#ffffff', '#d8dce6', '#9096a6', '#5a5e6a'],
  GLINT: '#e4e8f0',
  SHELL: '#2c2e35',
  SMOKE: ['#acacb4', '#a0a0a8', '#88888f', '#76767e'],
};
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

const build = ({ P, HOT, GLINT, SHELL, SMOKE }: Look): Emitter[] => {
  /** Hot streaks thrown along `dir` with spread `spread` (speed of the random part). */
  const streaks = (id: string, count: number, dir: [number, number, number], spread: [number, number], life: [number, number], size: [number, number], stretch: number): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
    lifetime: life, speed: spread, size, bursts: [{ time: 0, count }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: dir, gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.25 },
    colorOverLifetime: [{ t: 0, color: HOT[0], a: 1 }, { t: 0.06, color: HOT[1], a: 1 }, { t: 0.22, color: HOT[2], a: 1 }, { t: 0.75, color: HOT[3], a: 0.8 }, { t: 1, color: HOT[3], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.45 },
  });

  /** One arm of the ping glint: a soft dot drifting slowly along `dir` and stretched back over the contact point
   * (length = size + speed * stretch, drawn behind the motion), so the arm reaches `len` out the other way. */
  const arm = (id: string, dir: [number, number], len: number, life: number): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: life, size: 0.065, velocity: [-dir[0] * 0.2, -dir[1] * 0.2, 0],
    // warm steel-yellow pushed past white on a dark ground; alpha, so it still shows as a pale gold needle on a light one
    colorOverLifetime: [{ t: 0, color: GLINT, a: 1 }, { t: 0.45, color: GLINT, a: 0.6 }, { t: 1, color: P[2], a: 0 }],
    render: { mode: 'stretched', stretch: len / 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1.9, order: 1 },
  });

  /** The white-hot needle inside an arm: thinner, additive, drawn over the gold. */
  const needle = (id: string, dir: [number, number], len: number, life: number): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: life, size: 0.028, velocity: [-dir[0] * 0.2, -dir[1] * 0.2, 0],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.4, color: P[4], a: 0.5 }, { t: 1, color: P[3], a: 0 }],
    render: { mode: 'stretched', stretch: len / 0.2, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  });

  /** The amber shell under an arm: wider, darker, plain alpha, drawn first; on a dark ground it is the warm halo of
   * the glint, on a light one it is what keeps the glint's shape visible. */
  const shell = (id: string, dir: [number, number], len: number, life: number): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: life, size: 0.22, velocity: [-dir[0] * 0.2, -dir[1] * 0.2, 0],
    colorOverLifetime: [{ t: 0, color: SHELL, a: 1 }, { t: 0.5, color: SHELL, a: 0.6 }, { t: 1, color: P[1], a: 0 }],
    render: { mode: 'stretched', stretch: len / 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  });

  return [
    {
      // Smoke: a faint curl of hot-metal smoke lifting off the contact, the residue.
      id: 'smoke', phase: 'impact', anchor: 'target', ...one, space: 'world',
      bursts: [{ time: 0.02, count: 1 }], lifetime: 0.9, size: 0.4, rotation: 20, velocity: [0.12, 0.32, 0],
      // the atlas carries the colour (white tint)
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.12 }, { t: 0.15, color: '#ffffff', a: 0.24 }, { t: 0.6, color: '#ffffff', a: 0.12 }, { t: 1, color: '#ffffff', a: 0 }],
      sizeOverLifetime: [[0, 0.4], [0.4, 0.85], [1, 1.15]],
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
    },
    {
      // Embers: a couple of slow cooling sparks that float down after the shower; the last light to go.
      id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
      lifetime: [0.6, 0.85], speed: [0.4, 1], size: [0.016, 0.022], bursts: [{ time: 0.03, count: 4 }],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [1.2, 1.4, 0], gravity: 2.5,
      colorOverLifetime: [{ t: 0, color: HOT[1], a: 1 }, { t: 0.5, color: HOT[2], a: 0.9 }, { t: 1, color: HOT[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
    },
    // the main shower, thrown up and to the right along the deflected blade
    streaks('shower', 34, [2.9, 2.8, 0.3], [0.5, 1.7], [0.28, 0.55], [0.022, 0.032], 0.06),
    // a few short streaks kicked back the other way
    streaks('kick', 6, [-2.6, 1.6, 0], [0.3, 1.0], [0.12, 0.24], [0.014, 0.02], 0.05),
    // the amber shell of the ping, under the glow and the arms
    {
      id: 'shell_glow', phase: 'impact', anchor: 'target', ...one, space: 'world',
      lifetime: 0.14, size: 0.46,
      colorOverLifetime: [{ t: 0, color: SHELL, a: 1 }, { t: 0.4, color: SHELL, a: 0.55 }, { t: 1, color: P[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    shell('shell_r', [1, 0.06], 0.6, 0.14),
    shell('shell_l', [-1, -0.06], 0.75, 0.14),
    shell('shell_u', [0.05, 1], 0.32, 0.11),
    {
      // Glow: a small, tight hot spot under the glint (no wide round bloom), alpha like the arms; one to two frames.
      id: 'glow', phase: 'impact', anchor: 'target', ...one, space: 'world',
      lifetime: 0.12, size: 0.3,
      colorOverLifetime: [{ t: 0, color: GLINT, a: 1 }, { t: 0.35, color: GLINT, a: 0.6 }, { t: 1, color: P[2], a: 0 }],
      sizeOverLifetime: [[0, 0.8], [0.25, 1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 2.0 },
    },
    // the ping: four needle arms of a lens glint, wider than tall and uneven
    arm('ping_r', [1, 0.06], 0.6, 0.13),
    arm('ping_l', [-1, -0.06], 0.75, 0.13),
    arm('ping_u', [0.05, 1], 0.32, 0.1),
    arm('ping_d', [-0.05, -1], 0.24, 0.1),
    needle('needle_r', [1, 0.06], 0.55, 0.11),
    needle('needle_l', [-1, -0.06], 0.68, 0.11),
    {
      // Hot point: the white-hot contact itself, the brightest value, over everything for two frames.
      id: 'hot', phase: 'impact', anchor: 'target', ...one, space: 'world',
      lifetime: 0.1, size: 0.16,
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.5, color: P[4], a: 0.6 }, { t: 1, color: P[3], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
    },
  ];
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/parry',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'hold', start: 0.1, end: 0.4 },
    { name: 'linger', start: 0.4, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
  },
  lights: [{ id: 'ping', anchor: 'target', phase: 'impact', color: '#f6e6cc', intensity: [[0, 4], [0.3, 1], [1, 0]], range: 2.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.012, frequency: 34, seconds: 0.06 }], hitstop: { seconds: 0.07 } },
});
