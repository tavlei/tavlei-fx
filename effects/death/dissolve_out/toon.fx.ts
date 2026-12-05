// death/dissolve_out, toon: a unit leaves the world (basic intensity). A unit-sized stand-in silhouette (a tall hard
// capsule) takes a quick flash, then breaks up in hard noise chunks; a bright rim band and a dark outline band trail the
// dissolve front (three copies with the same noise, each eroding a little later), while sparks/embers lift off it and a
// few flat puffs rise and fade. Nothing stays behind. One look, recoloured per element from its taxonomy ramp (fire,
// arcane, neutral).
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own dissolve shader. Light-background read: alpha-blended flat bands with the element's darkest
// stop as the outline band; the only additive layer is a small low glow. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `body` is the stand-in's own flat colour per element. */
const RAMPS: Record<string, { p: Palette; body: string; smoke: string }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], body: '#4a2a26', smoke: '#5e4c58' },
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], body: '#3e2a66', smoke: '#5a3c86' },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], body: '#56565e', smoke: '#5a5a62' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, body, smoke }: { p: Palette; body: string; smoke: string }): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 0.5, color: p[2], a: 0.15 }, { t: 1, color: p[1], a: 0 }],
  puffs: bandsAt([[0, smoke, 0.8], [0.5, smoke, 0.55], [0.8, smoke, 0.3]]),
  outline: bandsAt([[0, p[0], 1]]),
  rim: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.6, p[2], 1]]),
  body: bandsAt([[0, '#ffffff', 1], [0.06, p[3], 1], [0.12, body, 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;

const LIFE = 0.95; // how long the silhouette takes to dissolve
/** The stand-in: a disc sprite stretched along a tiny downward drift, so it extends up from the ground point
 * (length = size + speed x stretch). */
const capsule = (size: number, life: number, material: string): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: life,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  render: { mode: 'stretched', stretch: 105, texture: 'disc', blend: 'alpha', intensity: 1, material },
});

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: glow, puffs, capsule bands (outline → rim → body), ring, embers.
const emitters: Emitter[] = [
  {
    // Low glow on the dissolving body: additive and smaller than it.
    id: 'glow', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: LIFE, speed: 0, size: 1.6, velocity: [0, 0.6, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Flat puffs that rise off the body as it goes, and outlive it.
    id: 'puffs', phase: 'linger', anchor: 'source', loop: true, rate: 9, bursts: [{ time: 0, count: 2 }], maxParticles: 10,
    lifetime: [0.55, 0.7], speed: [0.1, 0.3], size: [0.3, 0.42], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Three copies of the capsule with the same noise: the outline erodes last, the rim a little before it, the body
  // first, so a bright band and a dark band follow every dissolve front.
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.82, LIFE, 'erode_late') } as Emitter,
  { id: 'rim', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.78, LIFE, 'erode_mid') } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.74, LIFE, 'erode') } as Emitter,
  {
    // A thin hard ring on the hit that starts the death: the first layer gone.
    id: 'ring_outline', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.9, velocity: [0, 3, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.78, velocity: [0, 3, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Embers / sparkles lifting off the body all through the dissolve.
    id: 'embers', phase: 'linger', anchor: 'source', loop: true, rate: 22, bursts: [{ time: 0, count: 4 }], maxParticles: 24,
    lifetime: [0.4, 0.6], speed: [0.2, 0.5], size: [0.1, 0.16], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 2.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy; only the dissolve threshold timing differs (later copies erode later). */
const noise = { node: 'noise' as const, scale: 0.9, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 9 };
const erode = (from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'death/dissolve_out',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  materials: {
    erode: erode(0.08, 1),
    erode_mid: erode(0.02, 0.94),
    erode_late: erode(0, 0.9),
  },
});
