// impact/ricochet, toon: a basic glancing hit (small, low saturation, simple), aimed along the incoming shot (local +X
// yawed from source to target). A small star pops at the contact point and is gone in two frames; one bright streak
// (with a darker outline streak under it) leaves the surface at a shallow upward angle; a lopsided fan of thin sparks
// skids off on the same side, spreading and arcing down; a short groove marks the skid behind the contact point and a small dust puff
// hangs at the contact point. Everything sits on the exit side of the hit: no radial burst, no ring.
// Light-background read: star and the bright streak sit on darker outline bands; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter sits on the target and is aimed: local +X is the incoming shot's direction. */
function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** The glance: the bright streak leaves at about 35 degrees above the incoming line. */
const GLANCE: [number, number, number] = [6, 4.2, 0];
const streak = (id: string, size: number, grad: Gradient, order?: number): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.17, size, velocity: GLANCE, gravity: 3, colorOverLifetime: grad,
    sizeOverLifetime: [[0, 1.2], [0.3, 1], [1, 0.25]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, ...(order ? { order } : {}) },
  });

const build = (p: Palette): Emitter[] => [
  // Dust: a small puff left at the contact point, quieter than everything else.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.26, 0.32], size: [0.24, 0.3], maxParticles: 3,
    bursts: [{ time: 0.03, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, speed: [0.2, 0.4],
    velocity: [0.5, 0.35, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, '#8a7a6a', 0.75], [0.45, '#5a4e44', 0.55], [0.8, '#5a4e44', 0.28]]),
    sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Scrape: a short dark groove left along the incoming line, behind the contact point, where the shot skidded.
  em({
    id: 'scrape', phase: 'impact', lifetime: 0.24, size: 0.09, velocity: [0.15, 0, 0],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 0.9], [0.7, p[1], 0.45]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 3, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  streak('streak_back', 0.34, bandsAt([[0, p[1], 1], [0.5, p[0], 0.85]])),
  // The skid fan: thin sparks thrown to one side (a forward-up drift plus a random spread), arcing down.
  em({
    id: 'fan', phase: 'impact', lifetime: [0.14, 0.22], size: [0.05, 0.07], speed: [1.4, 2.8], maxParticles: 14,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.03 }, velocity: [3.6, 1.5, 0], gravity: 8,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  streak('streak', 0.24, bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), 1),
  // Contact star: small, amber on a dark outline star, pops past full size on frame 1, gone by frame 3.
  em({
    id: 'star_back', phase: 'impact', lifetime: 0.08, size: 1.0, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'star', phase: 'impact', lifetime: 0.08, size: 0.84, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Hot core on the star: the brightest value, gone with it.
  em({
    id: 'core', phase: 'impact', lifetime: 0.07, size: 0.26,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const BASE = build(PHYSICAL);
const grads = Object.fromEntries(BASE.map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/ricochet',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.07 },
    { name: 'dissipation', start: 0.07, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads } },
  emitters: BASE,
});
