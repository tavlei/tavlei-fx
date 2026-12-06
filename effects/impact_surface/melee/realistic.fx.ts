// impact_surface/melee, realistic (basic, physical): a blade swung left to right biting into a stone floor. The
// contact flash is drawn out along the surface in the swing direction (a tapered hot smear over a darker amber shell,
// two frames, no disc); a dense fan of hot streaks skims low along the floor the way the blade travelled, of mixed
// lengths, with a few steeper ones, arcing down and skipping; angular stone chips knocked up and forward that arc
// under gravity and bounce once; a low dust puff (Kandinsky 6 Lite video -> 4x4 flipbook,
// textures/flipbooks/k6lite/smoke_puff_s22.png, white, over a plain grey-brown body) dragged along the cut; and a
// scuff left in the floor: a few short ragged dark scratches with a brief hot line that cools fast, fading with the
// dust. Small, low saturation, no rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling, hot to cold (blackbody, moderate saturation). */
const HOT = ['#fff8ec', '#f6c27a', '#c45e1c', '#7a3010'] as const;
/** Shell under the flash: keeps its shape on a light ground. */
const SHELL = '#5e3418';
/** Stone dust: cool-warm low-saturation greys, dark to light. */
const DUST = ['#4a4440', '#766e66'] as const;
/** The gouge: scraped stone, warm dark grey. */
const GOUGE = '#3e342c';
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

/** Swing direction along the floor: to the right, a little up off the surface. */
const SWING: [number, number] = [0.97, 0.12];

/** A soft sprite drifting slowly back along the swing, stretched forward over the contact point into a smear `len` long. */
const smear = (id: string, size: number, len: number, life: number, grad: Emitter['colorOverLifetime'], blend: 'alpha' | 'additive', intensity: number, order?: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...one, space: 'world',
  lifetime: life, size, velocity: [-SWING[0] * 0.2, -SWING[1] * 0.2, 0],
  colorOverLifetime: grad,
  render: { mode: 'stretched', stretch: len / 0.2, texture: 'soft_circle', blend, intensity, ...(order === undefined ? {} : { order }) },
});

/** Hot streaks thrown along `dir`. */
const sparks = (id: string, count: number, dir: [number, number, number], spread: [number, number], life: [number, number], size: [number, number], stretch: number, time = 0): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
  lifetime: life, speed: spread, size, bursts: [{ time, count }],
  shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: dir, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
  colorOverLifetime: [{ t: 0, color: HOT[0], a: 1 }, { t: 0.15, color: HOT[1], a: 1 }, { t: 0.4, color: HOT[2], a: 1 }, { t: 0.8, color: HOT[3], a: 0.85 }, { t: 1, color: HOT[3], a: 0 }],
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
});

const emitters: Emitter[] = [
  {
    // Scuff: the floor scraped where the edge bit, a few short ragged dark scratches at slightly different angles and
    // lengths along the swing (no single clean bar); under everything, fading out with the dust by about 1.1 s.
    id: 'gouge', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.9, 1.15], speed: [0.004, 0.014], size: [0.04, 0.08], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [0.1, 0, 0.012],
    colorOverLifetime: [{ t: 0, color: GOUGE, a: 0 }, { t: 0.04, color: GOUGE, a: 0.5 }, { t: 0.45, color: GOUGE, a: 0.32 }, { t: 1, color: GOUGE, a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 2.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Scorch: hot metal smeared into the scratch, a short dull-orange glow that cools to nothing within ~0.3 s.
    id: 'scorch', phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: 0.3, size: 0.05, velocity: [0.03, 0, 0],
    colorOverLifetime: [{ t: 0, color: HOT[1], a: 1 }, { t: 0.25, color: HOT[2], a: 0.8 }, { t: 0.6, color: HOT[3], a: 0.35 }, { t: 1, color: HOT[3], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 10, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: -1 },
  },
  {
    // Dust body: the grey-brown stone dust dragged along the cut, a few soft lumps pushed forward and low.
    id: 'dust_shade', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.9, 1.2], speed: [0.1, 0.35], size: [0.4, 0.6], bursts: [{ time: 0.01, count: 5 }, { time: 0.05, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0.75, 0.45, 0], gravity: 0.8,
    colorOverLifetime: [{ t: 0, color: DUST[1], a: 0.55 }, { t: 0.3, color: DUST[0], a: 0.45 }, { t: 0.7, color: DUST[0], a: 0.22 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Dust puff: the generated clip, one copy rolling forward along the floor and slowing.
    id: 'dust', phase: 'impact', anchor: 'target', ...one, bursts: [{ time: 0.01, count: 1 }], space: 'world',
    lifetime: 1.15, size: 0.8, rotation: 10, velocity: [0.7, 0.4, 0], gravity: 0.6,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0.05 }, { t: 0.25, color: '#ffffff', a: 0.04 }, { t: 0.7, color: '#ffffff', a: 0.02 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.85], [1, 1.15]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Chips: angular stone flakes knocked up and forward, arcing under gravity and bouncing once.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.7, 0.95], speed: [0.5, 1.3], size: [0.06, 0.1], bursts: [{ time: 0, count: 9 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [1.5, 2.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.05 },
    colorOverLifetime: [{ t: 0, color: P[1], a: 1 }, { t: 0.8, color: P[0], a: 1 }, { t: 1, color: P[0], a: 0 }],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // the main fan: long hot streaks skimming low along the floor in the swing direction
  sparks('skim', 36, [4.2, 1.1, 0], [0.5, 2.0], [0.3, 0.6], [0.044, 0.06], 0.075),
  // a few steeper, shorter ones kicked up off the edge, slightly later
  sparks('kick', 12, [2.0, 3.2, 0], [0.4, 1.4], [0.22, 0.42], [0.034, 0.046], 0.06, 0.03),
  // the darker amber shell under the contact flash
  smear('shell', 0.36, 0.7, 0.16, [{ t: 0, color: SHELL, a: 1 }, { t: 0.5, color: SHELL, a: 0.7 }, { t: 1, color: P[1], a: 0 }], 'alpha', 1),
  // the contact flash: a hot smear drawn out along the floor in the swing direction
  smear('flash', 0.14, 0.6, 0.12, [{ t: 0, color: HOT[1], a: 1 }, { t: 0.45, color: HOT[1], a: 0.6 }, { t: 1, color: P[2], a: 0 }], 'alpha', 2.0, 1),
  smear('core', 0.05, 0.46, 0.1, [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.4, color: P[4], a: 0.5 }, { t: 1, color: P[3], a: 0 }], 'additive', 2.5, 2),
];

export default defineEffect({
  id: 'impact_surface/melee',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  // neutral: cool slate, so the contact keeps a dark shell and a mid body on a light ground (an auto-mapped neutral
  // turns the flash white on white)
  elements: {
    physical: { gradients: {} },
    neutral: {
      gradients: {
        shell: [{ t: 0, color: '#2c2e35', a: 1 }, { t: 0.5, color: '#2c2e35', a: 0.7 }, { t: 1, color: '#6b6b73', a: 0 }],
        flash: [{ t: 0, color: '#c8ccd8', a: 1 }, { t: 0.45, color: '#8a90a0', a: 0.6 }, { t: 1, color: '#6b6b73', a: 0 }],
        core: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.4, color: '#fafafc', a: 0.5 }, { t: 1, color: '#dcdce0', a: 0 }],
      },
    },
  },
  emitters,
  materials: {
    // soft particles only: no uv warp (small warped lumps read as stars)
    soft: { nodes: [{ node: 'soft', distance: 0.15 }] },
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
  },
  lights: [{ id: 'flash', anchor: 'target', phase: 'impact', color: '#f6e2c4', intensity: [[0, 3], [0.4, 0.8], [1, 0]], range: 1.8 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.012, frequency: 32, seconds: 0.06 }], hitstop: { seconds: 0.05 } },
  rigView: 'elevated',
});
