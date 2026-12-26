// A vertical shaft of light marks the target. Translucent outer layers leave the silhouette
// legible when the target intersects the shaft. Halos and glints provide the upward motion.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: a cool slate ramp (a pure grey reads as colourless), same value order. */
const NEUTRAL: Palette = ['#1a2230', '#4a5b74', '#8ea4c2', '#cddaea', '#f6f9fd'];

/** Hard steps at given times: each band holds its colour until the next key. */
function bandsAt(keys: [t: number, color: string, a: number][]): Gradient {
  return keys.flatMap(([t, color, a], i) => {
    const end = i + 1 < keys.length ? keys[i + 1]![0] - 1e-4 : 1;
    return [{ t, color, a }, { t: Math.round(end * 1e4) / 1e4, color, a }];
  });
}
/** Equal-width hard steps. */
const bands = (stops: [color: string, a: number][]): Gradient =>
  bandsAt(stops.map(([c, a], i) => [Math.round((i / stops.length) * 1e4) / 1e4, c, a]));

const H = 7.5;
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const cone = (radius: number, height: number) => ({
  procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius * 1.25, height, segments: 32,
});
const ring = (inner: number, outer: number) => ({ procedural: 'ring' as const, inner, outer, segments: 64 });

function lightBand(p: Palette, alpha: number): Gradient {
  return [
    { t: 0, color: p[4], a: Math.min(1, alpha * 2) },
    { t: 0.13, color: p[3], a: alpha },
    { t: 0.43, color: p[2], a: alpha * 0.8 },
    { t: 0.65, color: p[3], a: alpha },
    { t: 1, color: p[2], a: 0 },
  ];
}

const gradients = (p: Palette): Record<string, Gradient> => ({
  // Hard rings: a dark outline under a gold band and a pale inner band, flat (no glow).
  telegraph_outline: bandsAt([[0, p[0], 0.9]]),
  telegraph: bands([[p[1], 1], [p[2], 1]]),
  telegraph_inner: bands([[p[2], 1], [p[3], 1]]),
  guide_line: bands([[p[0], 0.5], [p[0], 0.8], [p[0], 0.9]]),
  guide_ray: bands([[p[3], 0.2], [p[3], 0.6], [p[4], 1]]),
  flash: bands([['#ffffff', 1], [p[4], 0.6]]),
  aura: lightBand(p, 0.09),
  veil: lightBand(p, 0.15),
  body: lightBand(p, 0.28),
  core: lightBand(p, 0.78),
  halo: bands([[p[4], 1], [p[3], 0.95], [p[2], 0.7]]),
  ground_ring_outline: bandsAt([[0, p[0], 0.9]]),
  ground_ring: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  ground_ring_inner: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]),
  sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
  halo_pulse: bands([[p[3], 0.9], [p[2], 0.75], [p[1], 0.5]]),
  rising: bands([[p[4], 1], [p[3], 1], [p[2], 1]]),
});

const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, size: 1, maxParticles: 2 } as const;
const still = { shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

function shaft(id: string, radius: number): Emitter {
  return {
    id, phase: 'impact', anchor: 'target', ...once, ...still, lifetime: 1.55,
    sizeOverLifetime: [[0, 0.65], [0.05, 1.2], [0.14, 1], [0.68, 0.95], [0.83, 0.72], [1, 0]],
    render: { mode: 'mesh', mesh: cone(radius, H), texture: SOLID, blend: 'additive', intensity: 1, order: 0 },
  };
}

/** A flat ring on the ground, one band of a hard banded ring. */
function groundRing(id: string, phase: 'anticipation' | 'impact', inner: number, outer: number, lifetime: number, size: number, curve: [number, number][], order: number): Emitter {
  return {
    id, phase, anchor: 'target', ...once, ...still, lifetime, size, sizeOverLifetime: curve,
    render: { mode: 'mesh', mesh: ring(inner, outer), texture: SOLID, blend: 'alpha', intensity: 1, cull: 'none', order },
  };
}

const emitters: Emitter[] = [
  // Anticipation: a ring closes in on the ground spot and a thin, dark-lined guide ray drops onto it.
  ...([['telegraph_outline', 0.6, 0.8], ['telegraph', 0.62, 0.78], ['telegraph_inner', 0.66, 0.73]] as const).map(([id, i, o], k) =>
    groundRing(id, 'anticipation', i, o, 0.4, 1, [[0, 1], [1, 0.55]], -6 + k)),
  {
    id: 'guide_line', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.06, H), texture: SOLID, blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'guide_ray', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.035, H), texture: SOLID, blend: 'additive', intensity: 2.2 },
  },
  // Impact: the bright central shaft appears inside a wider translucent glow.
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, ...still, lifetime: 0.14, size: 2,
    sizeOverLifetime: [[0, 0.5], [0.35, 1.05], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 1.8, order: 3 },
  },
  shaft('aura', 0.61),
  shaft('veil', 0.39),
  shaft('body', 0.21),
  shaft('core', 0.075),
  {
    // Halos rise up the column and shrink.
    id: 'halo', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.45, 0.55], speed: 0, size: [1.5, 1.7], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3, 0],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  // A hard banded ground ring spreads out from the column's foot, then is drawn back in under it.
  ...([['ground_ring_outline', 0.66, 1.0], ['ground_ring', 0.69, 0.97], ['ground_ring_inner', 0.75, 0.88]] as const).map(([id, i, o], k) =>
    groundRing(id, 'impact', i, o, 0.6, 1, [[0, 0.5], [0.3, 1], [0.6, 1.05], [1, 0.3]], -6 + k)),
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 32,
    lifetime: [0.3, 0.45], speed: [1.4, 2.4], size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 22 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.8, 0],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    gravity: 6,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'additive', intensity: 1.6, order: 2 },
  },
  // Hold: halo pulses and light streaks keep rising along the column.
  {
    id: 'halo_pulse', phase: 'hold', anchor: 'target', loop: true, maxParticles: 6,
    lifetime: 0.5, speed: 0, size: 1.3, rate: 4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3, 0],
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'rising', phase: 'hold', anchor: 'target', loop: true, maxParticles: 40,
    lifetime: [0.35, 0.45], speed: 0, size: [0.06, 0.09], rate: 24, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'circle', radius: 0.75 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.6, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1, order: -4 },
  },
];

const looks = { holy: gradients(HOLY), neutral: gradients(NEUTRAL) };
export default defineEffect({
  id: 'beam/pillar',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(looks).map(([k, g]) => [k, { gradients: g }])),
  lights: [
    { id: 'pillar_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 3], [1, 2]], range: 1.6 },
    { id: 'hold_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2], [1, 1.5]], range: 1.6 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 1.5], [0.7, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.15, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: looks.holy[e.id]! })),
});
