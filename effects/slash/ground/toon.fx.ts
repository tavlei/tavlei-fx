// slash/ground, toon: a downward cleave that bites into the ground. A wind-up crescent rises, the blade sweeps down flat to the floor, and
// the contact tears a flat crack forward along the floor line, with speed lines, a trail of dust puffs and sparks.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** One flat-banded look per gradient key; emitter ids map to a key by dropping numeric suffixes (`body_1_2` -> `body`). */
const look = (p: Palette, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    windup: bandsAt([[0, ink, 0.8]]),
    puffs: bandsAt([[0, p[2], 0.75], [0.4, p[1], 0.6], [0.8, p[1], 0.3]]),
    dust: bandsAt([[0, p[1], 0.7], [0.5, p[1], 0.45], [0.8, p[0], 0.25]]),
    outline: bandsAt([[0, ink, 1]]),
    body: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
    lead: bandsAt([[0, hot, 1], [0.7, warm, 1]]),
    ring_outline: bandsAt([[0, ink, 1], [0.5, ink, 0.6]]),
    ring: bandsAt([[0, warm, 1], [0.5, p[2], 0.85]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, p[2], 1]]),
    speed: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, p[2], 0.8]]),
    speed_outline: bandsAt([[0, ink, 0.9]]),
    crest_outline: bandsAt([[0, ink, 1]]),
    crest: bandsAt([[0, warm, 1], [0.5, p[2], 1]]),
    crack: bandsAt([[0, ink, 0.9], [0.6, p[0], 0.5]]),
    crack_core: bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.6]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const REACH = 1.9;
const arcMesh = (width: number, arc: number, radius = REACH) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 96 });

type Rot = [number, number, number];
interface Stroke {
  k: number; t0: number; rot0: Rot; rot1: Rot; steps: number; arc: number; wmul?: number; reach?: number;
  stepDt?: number; life?: number; hold?: number; anchor?: 'source' | 'target';
}
/** ONE long thin crescent redrawn `steps` times a frame apart (cel animation of one stroke), in three flat bands. */
const stroke = (s: Stroke): Emitter[] => {
  const reach = s.reach ?? REACH, w = s.wmul ?? 1, dt = s.stepDt ?? 0.045, life = s.life ?? 0.12;
  const parts = [
    { id: 'outline', width: 0.66 * w, arc: s.arc + 8, radius: reach + 0.03, life: life + 0.01 },
    { id: 'body', width: 0.52 * w, arc: s.arc, radius: reach, life },
    { id: 'lead', width: 0.2 * w, arc: s.arc - 14, radius: reach - 0.04, life: life / 2 },
  ];
  return Array.from({ length: s.steps }, (_, i) => {
    const f = s.steps > 1 ? i / (s.steps - 1) : 0;
    const rot = s.rot0.map((a, j) => a + (s.rot1[j]! - a) * f) as Rot;
    const last = i === s.steps - 1 && s.hold;
    return parts.map((q): Emitter => ({
      id: `${q.id}_${s.k}_${i}`, phase: 'impact', anchor: s.anchor ?? 'source', aim: true, ...once(s.t0 + i * dt),
      lifetime: last ? q.life + s.hold! * (q.id === 'lead' ? 0.6 : 1) : q.life, size: 1, rotation3d: rot,
      shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
      sizeOverLifetime: last ? [[0, 0.95], [0.15, 1.03], [0.6, 1], [1, 0.82]] : [[0, 0.95], [0.2, 1.03], [1, 1]],
      render: { mode: 'mesh', mesh: arcMesh(q.width, q.arc, q.radius), texture: 'disc', blend: 'alpha', intensity: 1 },
    }));
  }).flat();
};
/** Contact hit at time t: banded star flash, ring, sparks. scale scales all. */
const hit = (n: number, t: number, sc = 1, sparks = 10, flip = 1): Emitter[] => [
  {
    id: `ring_outline_${n}`, phase: 'impact', anchor: 'target', aim: true, ...once(t + 0.01),
    lifetime: 0.1, size: 1.3 * sc, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: `ring_${n}`, phase: 'impact', anchor: 'target', aim: true, ...once(t + 0.01),
    lifetime: 0.1, size: 1.2 * sc, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: `flash_outline_${n}`, phase: 'impact', anchor: 'target', aim: true, ...once(t),
    lifetime: 0.12, size: 1.35 * sc, rotation: 20 * flip, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: `flash_${n}`, phase: 'impact', anchor: 'target', aim: true, ...once(t),
    lifetime: 0.12, size: 1.15 * sc, rotation: 20 * flip, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: `sparks_${n}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: sparks + 4,
    lifetime: [0.25, 0.4], speed: [1.6, 3], size: [0.05, 0.07], bursts: [{ time: t + 0.01, count: sparks }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.3, 1.2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];
const puffs = (id: string, t: number, count: number, size: [number, number], vel: [number, number, number], radius = 0.15): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: count + 2,
  lifetime: [0.5, 0.62], speed: [0.3, 0.6], size, bursts: [{ time: t, count }], rotation: [0, 360],
  shape: { type: 'sphere', radius }, space: 'world', velocity: vel, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.6]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
});
const windup = (id: string, rot: Rot, arc = 110, t = 0.02, anchor: 'source' | 'target' = 'source', reach = REACH): Emitter => ({
  id, phase: 'anticipation', anchor, aim: true, ...once(t),
  lifetime: 0.08, size: 1, rotation3d: rot, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.8], [1, 1.05]],
  render: { mode: 'mesh', mesh: arcMesh(0.26, arc, reach), texture: 'disc', blend: 'alpha', intensity: 1 },
});

const crack = (id: string, size: number, t: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: 0.42, speed: 0, size,
  bursts: [{ time: t, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [1.6, 0, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.8, 1], [1, 0.3]],
  render: { mode: 'stretched', stretch: 0.9, texture: 'streak', blend: 'alpha', intensity: 1 },
});
/** Ground wave front: a crescent ')' riding forward along the floor line from the contact, thick edge leading (outline under a body). */
const crest = (id: string, size: number, t: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: 0.4, speed: 0, size, rotation: -90,
  bursts: [{ time: t, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [1.6, 0, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.4]],
  render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
});
const emitters: Emitter[] = [
  {
    id: 'speed_outline', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 3, lifetime: 0.22, speed: 0,
    size: 0.6, bursts: [{ time: 0.2, count: 2 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'speed', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 3, lifetime: 0.22, speed: 0,
    size: 0.4, bursts: [{ time: 0.2, count: 2 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Ground crack: a long dark flat band with a lighter core torn forward along the floor line from the contact, and a
  // crescent crest riding its front edge like a wave through the ground.
  crack('crack', 0.9, 0.19), crack('crack_core', 0.45, 0.2),
  crest('crest_outline', 0.95, 0.19), crest('crest', 0.8, 0.2),
  // Dust kicked along the crack: bursts one after another with falling speeds, so they spread in a row along the floor.
  ...[0.2, 0.25, 0.3, 0.35].map((t, i) => puffs(`dust_${i}`, t, 2, [0.4, 0.52], [1.3 - i * 0.38, 0.1, 0], 0.08)),
  windup('windup', [84, 20, 80]),
  // The cleave: starts at once (no empty lead-in), sweeps down flat onto the floor and holds there a moment.
  ...stroke({ k: 0, t0: 0.0, rot0: [84, 20, 80], rot1: [84, 20, 6], steps: 4, arc: 110, stepDt: 0.05, hold: 0.14 }),
  ...hit(0, 0.21, 1.3, 14),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/ground',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 25, seconds: 0.1 }], hitstop: { seconds: 0.07 } },
});
