// environment_loop/dust_motes, toon (neutral; idle): dust motes floating slowly in a slanted shaft of light. The shaft
// is two hard-edged bands of pale tint (a wide faint outer cone and a narrower, a little brighter inner cone) leaning
// in from the upper left down to a faint pool on the ground, drawn round by two thin mid-grey edge lines, so the shaft
// reads on a light ground too. Motes are one sprite (textures/toon/orb.png) cut by a
// ramp into flat bands: a dark grey rim, a pale amber body and a cream core (pure white only on the glints), so they read as
// filled dots on dark and light grounds. Motes pop in with a small scale pop, drift and waver slowly down the shaft,
// then shrink away; now and then one catches the light: a small four-point glint pops (dark-rimmed) and shrinks.
// Intro: the shaft opens with a small scale pop and the motes are there at once; outro: the shaft dims in flat steps
// over several frames while the motes keep floating. Motes and glints are fired by unseen carriers at fixed spots along
// the shaft, as steady streams, so the loop has no seam; the shaft is one particle per phase (the loop one lives exactly
// one loop period). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { capsule, carry } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Warm light: the shaft's outer and inner bands (mid values, so the cone reads on dark and on light), the motes' fill
 * and their core (a pale amber, below pure white; pure white is kept for the glints). */
const SHAFT = ['#b8955a', '#d9bb80'] as const;
const MOTE_FILL = '#c9a466';
const MOTE_CORE = '#f6e6bf';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.45;
const LOOP_END = 4.75;
const END = 5.2;
const PERIOD = LOOP_END - INTRO;
type Ph = 'intro' | 'loop' | 'outro';
const LIFE: Record<Ph, number> = { intro: INTRO, loop: PERIOD, outro: END - LOOP_END };
const SUFFIX: Record<Ph, string> = { intro: '_in', loop: '', outro: '_out' };

const SOLID = { file: 'textures/toon/solid.png' } as const;
const ORB = { file: 'textures/toon/orb.png' } as const;

/** The shaft leans this many degrees from vertical, its top to the upper left (light from a high window). */
const LEAN = 20;
const SHAFT_H = 2.95;
const R_BOTTOM = 0.78;
const R_TOP = 0.36;
const rad = (LEAN * Math.PI) / 180;
/** A point of the upright shaft (x across, h up from its base on the ground), leaned, relative to the source (1 m up). */
const lean = (x: number, h: number): Vec3 => [x * Math.cos(rad) - h * Math.sin(rad), x * Math.sin(rad) + h * Math.cos(rad) - 1, 0];
/** A point on the shaft axis `h` m above the ground. */
const onAxis = (h: number, side = 0): Vec3 => { const p = lean(0, h); return [p[0] + side, p[1], 0]; };

/** Unseen carriers: born at the source, they move to a spot in CARRY_LIFE and fire their layers there on death. */
const CARRY_LIFE = 0.05;
const hidden = bandsAt([[0, '#ffffff', 0]]);
const carrier = (id: string, phase: Ph, to: Vec3, subs: string[], rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 6,
  lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'point' }, space: 'world', velocity: carry(to, CARRY_LIFE),
  colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A shaft band: an open cone standing on the ground, narrow at the top, tilted by LEAN; only its near side draws. */
const cone = (id: string, bottom: number, top: number, life: number, order: number, curve: Emitter['sizeOverLifetime']): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[0, 0], [0, 0], [LEAN, LEAN]],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: bottom, radiusTop: top, height: SHAFT_H, segments: 32 }, texture: SOLID, blend: 'alpha', intensity: 1, order },
});
/** The pool of light on the ground under the shaft: a flat disc, faint. */
const pool = (id: string, life: number, curve: Emitter['sizeOverLifetime']): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
});
/** An edge line of the shaft, from the ground (or its base) to its top: a thin stretched band (barely drifting). */
const EDGE_W = 0.022;
const EDGES: [Vec3, Vec3][] = (() => {
  const l0 = lean(-R_BOTTOM, 0), l1 = lean(-R_TOP, SHAFT_H);
  // The left foot of the leaned cone dips under the ground: start the line where it meets the ground (y = -1).
  const s = (-1 - l0[1]) / (l1[1] - l0[1]);
  const left0: Vec3 = [l0[0] + (l1[0] - l0[0]) * s, -1, 0];
  return [[left0, l1], [lean(R_BOTTOM, 0), lean(R_TOP, SHAFT_H)]];
})();
const edge = (id: string, i: number, life: number) => {
  const c = capsule(EDGES[i]![0], EDGES[i]![1], EDGE_W, { drift: 0.004, reach: 0 });
  const em: Emitter = {
    id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
    lifetime: life, speed: 0, size: EDGE_W, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: c.velocity, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: c.stretch, texture: SOLID, blend: 'alpha', intensity: 1, order: -1 },
  };
  return { em, head: c.head };
};

const OPEN: [number, number][] = [[0, 0.92], [0.5, 1.05], [0.75, 0.98], [1, 1]];
const STEADY: [number, number][] = [[0, 1], [1, 1]];

/** The shaft layers of one phase: cones and pool fired from the ground, the edge lines from their heads. */
function shaft(phase: Ph): Emitter[] {
  const sfx = SUFFIX[phase], life = LIFE[phase], curve = phase === 'intro' ? OPEN : STEADY;
  const e0 = edge(`edge0${sfx}`, 0, life), e1 = edge(`edge1${sfx}`, 1, life);
  return [
    pool(`pool${sfx}`, life, curve),
    cone(`shaft_rim${sfx}`, R_BOTTOM, R_TOP, life, -2, curve),
    cone(`shaft_core${sfx}`, 0.42, 0.17, life, -1, curve),
    e0.em, e1.em,
    carrier(`light${sfx}`, phase, [0, -1, 0], [`pool${sfx}`, `shaft_rim${sfx}`, `shaft_core${sfx}`], 0, [{ time: 0, count: 1 }]),
    carrier(`edge0_at${sfx}`, phase, e0.head, [`edge0${sfx}`], 0, [{ time: 0, count: 1 }]),
    carrier(`edge1_at${sfx}`, phase, e1.head, [`edge1${sfx}`], 0, [{ time: 0, count: 1 }]),
  ];
}

/** A mote: pops in, holds, shrinks away. */
const MOTE: [number, number][] = [[0, 0.5], [0.06, 1.3], [0.12, 1], [0.9, 1], [0.96, 0.6], [1, 0]];
const mote: Emitter = {
  id: 'mote', sub: true, anchor: 'source', loop: false, maxParticles: 48,
  lifetime: [2.0, 2.5], speed: [0, 0.04], size: [0.1, 0.13], rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.05, -0.06, 0],
  noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: MOTE,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'mote', order: 1 },
};
/** A glint: a mote catches the light; a four-point star pops and shrinks, dark star behind the light one. */
const glint = (id: string, size: number, order: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 6,
  lifetime: 0.4, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', rotation: [0, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.12, 1.3], [0.3, 1], [0.85, 0.7], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

/** Spots along the shaft (height above the ground), where the motes are fired. */
const SPOTS = [0.45, 1.0, 1.55, 2.1, 2.55];
const GLINTS: Vec3[] = [onAxis(0.8, 0.12), onAxis(1.8, -0.1), onAxis(2.4, 0.08)];

const emitters: Emitter[] = [
  ...shaft('intro'), ...shaft('loop'), ...shaft('outro'),
  mote,
  glint('glint_back', 0.26, 2),
  glint('glint', 0.18, 3),
  // Motes: a steady stream at each spot (loop and outro); the intro places a few at once so the shaft is never empty.
  ...SPOTS.flatMap((h, i) => [
    carrier(`dust${i}`, 'loop', onAxis(h), ['mote'], 1.25, []),
    carrier(`dust${i}_out`, 'outro', onAxis(h), ['mote'], 1.25, []),
    carrier(`dust${i}_in`, 'intro', onAxis(h), ['mote'], 0, [{ time: 0, count: 3 }]),
  ]),
  ...GLINTS.map((p, i) => carrier(`spark${i}`, 'loop', p, ['glint_back', 'glint'], 0.5, [])),
];

/** Outro: the light steps down in flat bands over its last frames. */
const dim = (c: string, a: number) => bandsAt([[0, c, a], [0.55, c, a * 0.6], [0.8, c, a * 0.3]]);
const base: Record<string, [string, number]> = {
  shaft_rim: [SHAFT[0], 0.15], shaft_core: [SHAFT[1], 0.22], pool: [SHAFT[0], 0.18], edge0: [N[2], 1], edge1: [N[2], 1],
};
const gradients: Record<string, Gradient> = {
  mote: bandsAt([[0, '#ffffff', 1]]),
  glint_back: bandsAt([[0, N[1], 1]]),
  glint: bandsAt([[0, '#ffffff', 1]]),
  ...Object.fromEntries(Object.entries(base).flatMap(([k, [c, a]]) => [
    [k, bandsAt([[0, c, a]])], [`${k}_in`, bandsAt([[0, c, a]])], [`${k}_out`, dim(c, a)],
  ])),
};
const grads: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[e.id] ?? hidden]));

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
    // The orb's value cut into hard bands: dark grey rim, pale amber body, cream core.
    mote: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.15, MOTE_FILL, 1], [0.68, MOTE_CORE, 1]]) }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
