// environment_loop/dust_motes, toon (neutral; idle): dust specks floating slowly in a slanted shaft of light. The shaft
// is two hard-edged bands of pale tint (a wide faint outer cone and a narrower, a little brighter inner cone) leaning
// in from the upper left down to a faint pool on the ground. Specks are one sprite (textures/toon/orb.png) cut by a
// ramp into flat bands: a dark grey rim (so they read on a light ground too), a light body and a near-white core.
// Specks pop in with a small scale pop, drift and waver slowly down the shaft, then shrink away; a far layer of tiny
// plain specks adds depth, and now and then a speck catches the light: a small four-point glint pops (dark-rimmed)
// and shrinks. Intro: the shaft opens with a small scale pop as the sun comes out and the first specks pop in; outro:
// the shaft dims in flat steps and no new specks come. Specks and glints are fired by unseen carriers at fixed spots along
// the shaft, as steady streams, so the loop has no seam; the shaft is one particle per loop period. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.45;
const LOOP_END = 4.45;
const END = 5.2;
const PERIOD = LOOP_END - INTRO;

const SOLID = { file: 'textures/toon/solid.png' } as const;
const ORB = { file: 'textures/toon/orb.png' } as const;

/** The shaft leans this many degrees from vertical, its top to the upper left (light from a high window). */
const LEAN = 20;
const SHAFT_H = 2.95;
/** A point on the shaft axis `h` m above the ground, relative to the source (1 m above the ground). */
const onAxis = (h: number, side = 0): Vec3 => {
  const r = (LEAN * Math.PI) / 180;
  return [-Math.sin(r) * h + side, Math.cos(r) * h - 1, 0];
};

/** Unseen carriers: born at the source, they move to a spot in CARRY_LIFE and fire their layers there on death. */
const CARRY_LIFE = 0.05;
const hidden = bandsAt([[0, '#ffffff', 0]]);
const carrier = (id: string, phase: 'intro' | 'loop' | 'outro', to: Vec3, subs: string[], rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 6,
  lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'point' }, space: 'world', velocity: carry(to, CARRY_LIFE),
  colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A shaft band: an open cone standing on the ground, narrow at the top, tilted by LEAN; only its near side draws. */
const cone = (id: string, bottom: number, top: number, life: number, order: number, sizeCurve: Emitter['sizeOverLifetime']): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[0, 0], [0, 0], [LEAN, LEAN]],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: sizeCurve,
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: bottom, radiusTop: top, height: SHAFT_H, segments: 32 }, texture: SOLID, blend: 'alpha', intensity: 1, order },
});
const STEADY: [number, number][] = [[0, 1], [1, 1]];
const OPEN: [number, number][] = [[0, 0.8], [0.5, 1.08], [0.75, 0.97], [1, 1]];
const CLOSE: [number, number][] = [[0, 1], [1, 0.9]];
const shaftLayers = (suffix: string, life: number, curve: [number, number][]): Emitter[] => [
  cone(`shaft_rim${suffix}`, 0.78, 0.36, life, -2, curve),
  cone(`shaft_core${suffix}`, 0.42, 0.17, life, -1, curve),
];
/** The pool of light on the ground under the shaft: a flat disc, faint. */
const pool = (suffix: string, life: number, curve: [number, number][]): Emitter => ({
  id: `pool${suffix}`, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
});

/** A speck: pops in, holds, shrinks away. */
const SPECK: [number, number][] = [[0, 0], [0.06, 1.35], [0.12, 1], [0.85, 1], [1, 0]];
const speck = (id: string, size: Emitter['size'], material: string, order: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 40,
  lifetime: [2.2, 2.8], speed: [0, 0.04], size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.05, -0.06, 0],
  noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: SPECK,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material, order },
});
/** A glint: a speck catches the light; a four-point star pops and shrinks, dark star behind the light one. */
const glint = (id: string, size: number, order: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 6,
  lifetime: 0.4, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', rotation: [0, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0], [0.12, 1.3], [0.3, 1], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

/** Spots along the shaft (height above the ground), where the specks are fired. */
const SPOTS = [0.45, 1.0, 1.55, 2.1, 2.55];
const GLINTS: Vec3[] = [onAxis(0.8, 0.12), onAxis(1.8, -0.1), onAxis(2.4, 0.08)];

const emitters: Emitter[] = [
  ...shaftLayers('_in', INTRO, OPEN),
  pool('_in', INTRO, OPEN),
  ...shaftLayers('', PERIOD, STEADY),
  pool('', PERIOD, STEADY),
  ...shaftLayers('_out', END - LOOP_END, CLOSE),
  pool('_out', END - LOOP_END, CLOSE),
  speck('far', [0.045, 0.06], 'far', 0),
  speck('speck', [0.1, 0.13], 'speck', 1),
  glint('glint_back', 0.26, 2),
  glint('glint', 0.18, 3),
  // The shaft and its pool: one per phase (the loop one lives exactly one loop period, so it never doubles up).
  carrier('light_in', 'intro', [0, -1, 0], ['shaft_rim_in', 'shaft_core_in', 'pool_in'], 0, [{ time: 0, count: 1 }]),
  carrier('light', 'loop', [0, -1, 0], ['shaft_rim', 'shaft_core', 'pool'], 0, [{ time: 0, count: 1 }]),
  carrier('light_out', 'outro', [0, -1, 0], ['shaft_rim_out', 'shaft_core_out', 'pool_out'], 0, [{ time: 0, count: 1 }]),
  // Specks: a steady stream at each spot; the intro starts them all at once so the shaft is never empty.
  ...SPOTS.flatMap((h, i) => [
    carrier(`dust${i}`, 'loop', onAxis(h), ['speck'], 1.0, []),
    carrier(`dust${i}_far`, 'loop', onAxis(h, 0.05), ['far'], 0.8, []),
    carrier(`dust${i}_in`, 'intro', onAxis(h), ['speck'], 0, [{ time: 0, count: 2 }]),
    carrier(`dust${i}_far_in`, 'intro', onAxis(h, 0.05), ['far'], 0, [{ time: 0.05, count: 2 }]),
  ]),
  ...GLINTS.map((p, i) => carrier(`spark${i}`, 'loop', p, ['glint_back', 'glint'], 0.5, [])),
];

const gradients: Record<string, Gradient> = {
  shaft_rim: bandsAt([[0, N[4], 0.005]]),
  shaft_core: bandsAt([[0, N[4], 0.008]]),
  pool: bandsAt([[0, N[4], 0.005]]),
  // Going out: the light steps down in flat bands as the sun goes behind a cloud.
  shaft_rim_out: bandsAt([[0, N[4], 0.005], [0.35, N[4], 0.003], [0.7, N[4], 0.0015]]),
  shaft_core_out: bandsAt([[0, N[4], 0.008], [0.35, N[4], 0.005], [0.7, N[4], 0.002]]),
  pool_out: bandsAt([[0, N[4], 0.005], [0.35, N[4], 0.003], [0.7, N[4], 0.0015]]),
  far: bandsAt([[0, '#ffffff', 1]]),
  speck: bandsAt([[0, '#ffffff', 1]]),
  glint_back: bandsAt([[0, N[1], 1]]),
  glint: bandsAt([[0, N[4], 1]]),
};
const grads: Record<string, Gradient> = Object.fromEntries(
  emitters.map((e) => [e.id, gradients[e.id] ?? gradients[e.id.replace(/(_in|_out)$/, '')] ?? hidden]),
);

export default defineEffect({
  id: 'environment_loop/dust_motes',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads } },
  materials: {
    // The orb's value cut into hard bands: dark grey rim, light body, near-white core.
    speck: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.35, N[3], 1], [0.7, N[4], 1]]) }] },
    // Far specks: plain mid grey, no core (depth).
    far: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.5, N[2], 1]]) }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
