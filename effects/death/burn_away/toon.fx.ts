// death/burn_away, toon: a unit catches fire and burns away (fire, basic intensity). A unit-sized stand-in silhouette
// (a tall hard capsule) flashes and chars dark while a crown of flat cel flame tongues (cones seen as triangles, in
// three bands: dark red outside, orange, a small cream core) roars up around it; the capsule burns away in hard noise
// chunks (three copies with the same noise erode one after another, so a bright fire band and a dark outline band
// trail every burning edge), embers fly up, and the flames die into tall flat dark puffs over a scorch mark that
// outlasts everything. A thin hard ring marks the death on the ground.
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own dissolve shader. Light-background read: alpha-blended flat bands with a dark outline band.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light; `char` is the burnt body and the smoke, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const CHAR = ['#24181a', '#3e2a2a', '#5a4446', '#7a6466'] as const;
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc, so a mesh draws one flat
 * colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const p = FIRE;
const LOOK: Record<string, Gradient> = {
  scorch: bandsAt([[0, CHAR[0], 0.9], [0.8, CHAR[0], 0.6], [0.92, CHAR[0], 0.3]]),
  smoke: bandsAt([[0, CHAR[2], 0.9], [0.5, CHAR[1], 0.75], [0.8, CHAR[1], 0.4]]),
  outline: bandsAt([[0, p[0], 1]]),
  rim: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  body: bandsAt([[0, '#ffffff', 1], [0.05, p[3], 1], [0.12, p[1], 1], [0.22, CHAR[1], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
  flames_out: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]),
  flames_mid: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
  flames_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
};

const LIFE = 1.0; // how long the silhouette takes to burn away
/** The stand-in: a disc sprite stretched along a tiny downward drift, so it extends up from the ground point
 * (length = size + speed x stretch). */
const capsule = (size: number, material: string): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: LIFE,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  render: { mode: 'stretched', stretch: 100, texture: 'disc', blend: 'alpha', intensity: 1, material },
});
const once = { loop: false, rate: 0 } as const;

/** Flame tongues: flat cones (triangles from the side) with their base on a disc at the unit's feet, rising, popping
 * up past full size and shrinking away. They burn through the linger phase only; later ones are smaller. */
const tongues = (id: string, o: { radius: number; size: [number, number]; life: [number, number]; rate: number; lift: number; max: number }): Emitter => ({
  id, phase: 'linger', anchor: 'source', loop: true, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size, rate: o.rate,
  bursts: [{ time: 0, count: Math.round(o.rate / 8) }], shape: { type: 'circle', radius: o.radius }, space: 'world',
  velocity: [0, o.lift, 0], rotation3d: [[-14, 14], [0, 0], [-14, 14]], colorOverLifetime: [], textureSheet: FLAT,
  sizeOverLifetime: [[0, 0.15], [0.18, 1.12], [0.4, 1], [1, 0]],
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.24, radiusTop: 0, height: 1, segments: 12 }, texture: 'disc', blend: 'alpha', intensity: 1 },
});

// Draw order: the scorch mark under everything (order -1), then smoke, the capsule bands (outline, rim, body), the
// ring, the flames from the outside band in, embers.
const emitters: Emitter[] = [
  {
    // Scorch: a dark burnt mark spreads where the unit stood and stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0.05, count: 1 }], maxParticles: 1,
    lifetime: 1.55, speed: 0, size: 1.4, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 0.95], [0.35, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Smoke: tall flat dark puffs rise as the fire dies and outlive it.
    id: 'smoke', phase: 'dissipation', anchor: 'source', ...once, bursts: [{ time: 0, count: 4 }, { time: 0.12, count: 3 }, { time: 0.24, count: 2 }],
    maxParticles: 10, lifetime: [0.5, 0.6], speed: [0.1, 0.3], size: [0.36, 0.48], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 2.0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Three copies of the capsule with the same noise: the outline burns away last, the fire band a little before it,
  // the charred body first.
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.82, 'burn_late') } as Emitter,
  { id: 'rim', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.78, 'burn_mid') } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.74, 'burn') } as Emitter,
  {
    // A thin hard ring on the ground as the fire catches: the first layer gone.
    id: 'ring_outline', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.75, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.62, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  tongues('flames_out', { radius: 0.3, size: [0.9, 1.25], life: [0.4, 0.5], rate: 30, lift: 1.3, max: 20 }),
  tongues('flames_mid', { radius: 0.25, size: [0.65, 0.85], life: [0.32, 0.4], rate: 26, lift: 1.2, max: 14 }),
  tongues('flames_core', { radius: 0.18, size: [0.4, 0.55], life: [0.24, 0.3], rate: 20, lift: 1.1, max: 8 }),
  {
    // Embers fly up out of the fire.
    id: 'embers', phase: 'linger', anchor: 'source', loop: true, rate: 16, bursts: [{ time: 0, count: 4 }], maxParticles: 16,
    lifetime: [0.45, 0.6], speed: [0.3, 0.7], size: [0.09, 0.13], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 2.6, 0],
    noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy; only the dissolve threshold timing differs (later copies erode later). The cut is hard
 * (edge 0): toon chunks, no soft burn. */
const noise = { node: 'noise' as const, scale: 1.1, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 5 };
const burn = (from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'death/burn_away',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 1.05 },
    { name: 'dissipation', start: 1.05, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: LOOK } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOK[e.id]! })),
  materials: {
    burn: burn(0.1, 1),
    burn_mid: burn(0.03, 0.95),
    burn_late: burn(0, 0.9),
  },
  lights: [{ id: 'fire_light', anchor: 'source', phase: 'linger', color: 'element', intensity: [[0, 2], [0.7, 1.6], [1, 0.3]], range: 3 }],
});
