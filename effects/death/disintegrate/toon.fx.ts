// death/disintegrate, toon (basic): a unit breaks into glowing specks that lift off and fade, leaving almost nothing.
// A unit-sized stand-in silhouette (a tall hard capsule) takes a quick hot flash (two bands), then breaks up in hard noise chunks: a
// bright rim band and a dark outline band trail every dissolve front (three copies with the same noise, each eroding a
// little later). Out of the whole body, from the feet to the head, hot specks pop out (hidden carriers place them at
// three heights), lift off faster and faster and shrink out band by band: small square-ish specks plus a few bigger
// star specks; each speck steps from near-white down to the element's deep band so it reads on light ground too.
// Lightning adds tiny crackle flashes on the breaking body. A thin hard ground ring marks the moment. Nothing stays behind.
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own dissolve shader. Basic tier: small, muted ramps (each ramp mixed toward its grey).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Basic tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c) => mute(c, 0.2)) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light (muted); `body` is the stand-in's own flat colour per element. */
const RAMPS: Record<'fire' | 'lightning', { p: Palette; body: string }> = {
  fire: { p: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']), body: '#4a2a26' },
  lightning: { p: muted(['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff']), body: '#2e2c58' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const SEEDS = ['seed_low', 'seed_mid', 'seed_high'] as const;

const look = (el: 'fire' | 'lightning'): Record<string, Gradient> => {
  const { p, body } = RAMPS[el];
  const g: Record<string, Gradient> = {
    outline: bandsAt([[0, p[0], 1]]),
    rim: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.55, p[2], 1]]),
    body: bandsAt([[0, p[3], 1], [0.07, p[2], 1], [0.13, body, 1]]),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
    specks: bandsAt([[0, p[4], 1], [0.18, p[3], 1], [0.42, p[2], 1], [0.72, p[1], 1]]),
    stars: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    crackle: el === 'lightning' ? bandsAt([[0, p[4], 1], [0.3, p[2], 1], [0.6, p[3], 1]]) : HIDDEN,
  };
  for (const s of SEEDS) g[s] = HIDDEN;
  return g;
};
const ELEMENTS = { fire: look('fire'), lightning: look('lightning') };
const BASE = ELEMENTS.fire;

const LIFE = 0.95; // how long the silhouette takes to break up
/** The stand-in: a disc sprite stretched along a tiny downward drift, so it extends up from the ground point
 * (length = size + speed x stretch). */
const capsule = (size: number, material: string): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: LIFE,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  render: { mode: 'stretched', stretch: 100, texture: 'disc', blend: 'alpha', intensity: 1, material },
});

const CL = 0.05; // carrier life: it moves two steps (1/30 s) before it fires its death sub emitters
/** Hidden carriers that pop specks out of the body at height `y` (± the sphere radius) while it breaks up. */
const seed = (id: string, y: number, rate: number): Emitter => ({
  id, phase: 'linger', anchor: 'source', loop: true, rate, bursts: [{ time: 0, count: 3 }], maxParticles: 8,
  lifetime: CL, speed: 0, size: 0.01, shape: { type: 'sphere', radius: 0.24 }, space: 'world',
  velocity: [0, y * 30, 0], colorOverLifetime: [],
  subEmitters: [
    { trigger: 'death', emitter: 'specks' }, { trigger: 'death', emitter: 'stars' }, { trigger: 'death', emitter: 'crackle' },
  ],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// Draw order: the capsule bands (outline, rim, body), the ring,
// specks, star specks and crackle on top.
const emitters: Emitter[] = [
  // Three copies of the capsule with the same noise: the outline erodes last, the rim a little before it, the body
  // first, so a bright band and a dark band follow every dissolve front.
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.8, 'erode_late') } as Emitter,
  { id: 'rim', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.76, 'erode_mid') } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.72, 'erode') } as Emitter,
  {
    // A thin hard ring on the ground as the unit starts to go: the first layer gone.
    id: 'ring_outline', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.38, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Carriers at the feet, the chest and the head: the upper body goes a little faster than the feet.
  seed('seed_low', 0.4, 14),
  seed('seed_mid', 0.95, 18),
  seed('seed_high', 1.45, 18),
  {
    // Glowing specks: pop out of the body, lift off faster and faster with a little sway, step down the ramp and
    // shrink out.
    id: 'specks', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 2 }], maxParticles: 120,
    lifetime: [0.5, 0.7], speed: [0.1, 0.35], size: [0.055, 0.08], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.35, 0], gravity: -2.6,
    noise: { strength: 0.5, frequency: 1.8, scrollSpeed: 0.8, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.25, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // A few bigger star specks, slower: the brightest values of the effect.
    id: 'stars', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 60,
    lifetime: [0.55, 0.75], speed: [0.05, 0.2], size: [0.09, 0.12], rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.25, 0], gravity: -1.8,
    noise: { strength: 0.35, frequency: 1.4, scrollSpeed: 0.6, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.3], [0.25, 1], [0.75, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Lightning only: tiny six-ray crackle flashes where a speck breaks off, flickering two bands.
    id: 'crackle', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 40,
    lifetime: [0.12, 0.16], speed: 0, size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy; only the dissolve threshold timing differs (later copies erode later). The cut is hard
 * (edge 0): toon chunks, no soft burn. */
const noise = { node: 'noise' as const, scale: 1.2, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 13 };
const erode = (from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'death/disintegrate',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  materials: {
    erode: erode(0.1, 1),
    erode_mid: erode(0.04, 0.94),
    erode_late: erode(0, 0.9),
  },
  lights: [{ id: 'glow_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2], [0.5, 1], [1, 0.3]], range: 3 }],
});
