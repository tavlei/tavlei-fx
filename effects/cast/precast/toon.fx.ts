// cast/precast, toon (11 elements): energy gathering at the hand while the caster channels. Intro: the charge orb pops
// in past full size and settles; loop: a banded orb (outline, saturated band, pale core, an inner band throbbing against
// it), the brightest thing in frame, throbs twice per cycle while thin, dim outlined rings tighten into it in a steady
// stream (three always in flight), tapered motes streak inward and small stars pop around it; outro: the orb swells up
// white-hot, then snaps shut into the brightest moment, a six-ray flash with a white core, an outlined ring rushing
// outward and hot streaks thrown out on all sides. Basic tier: small, plain. The orb is one particle per loop cycle
// (its life overlaps the next by a few frames with the same size, so the loop has no seam); rings and motes are steady
// streams. One alpha layer set per band, so it holds on the light background; the only additive layer is a small low
// glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.25;
const PERIOD = 1.6;
const LOOP_END = INTRO + PERIOD;
/** The outro first swells the orb for SWELL seconds, then releases. */
const SWELL = 0.2;
const END = LOOP_END + SWELL + 0.55;
/** Orb life: one loop cycle plus a few frames of overlap with the next orb (same size at both ends). */
const ORB_LIFE = PERIOD + 0.05;
/** Rings per cycle; each lives three spacings. */
const RINGS = 4;
const RING_LIFE = (3 * PERIOD) / RINGS;
/** Two throbs per cycle; the curve's ends match, so the hand-over between orbs is invisible. */
const THROB: [number, number][] = [[0, 1], [0.12, 1.14], [0.25, 0.96], [0.5, 1], [0.62, 1.14], [0.75, 0.96], [0.97, 1], [1, 1]];
/** The inner band throbs against the orb (shrinks while the orb swells), so the orb is not a flat bullseye. */
const COUNTER: [number, number][] = [[0, 1], [0.12, 0.9], [0.25, 1.08], [0.5, 1], [0.62, 0.9], [0.75, 1.08], [0.97, 1], [1, 1]];

const look = (p: Palette): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[2], a: 0.3 }],
  ring_back: [{ t: 0, color: p[1], a: 0 }, { t: 0.15, color: p[1], a: 0.7 }, { t: 1, color: p[1], a: 0.7 }],
  ring: [{ t: 0, color: p[2], a: 0 }, { t: 0.15, color: p[2], a: 0.8 }, { t: 0.7, color: p[2], a: 0.8 }, { t: 1, color: p[3], a: 0.9 }],
  motes: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
  orb_back: bandsAt([[0, p[1], 1]]),
  swell_back: bandsAt([[0, p[1], 1]]),
  swell: bandsAt([[0, p[3], 1]]),
  swell_core: bandsAt([[0, '#ffffff', 1]]),
  orb: bandsAt([[0, p[2], 1]]),
  orb_inner: bandsAt([[0, p[3], 1]]),
  orb_core: bandsAt([[0, p[4], 1]]),
  stars: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  pop_back: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]]),
  release_back: bandsAt([[0, p[2], 1], [0.4, p[1], 0.6], [0.7, p[1], 0.25]]),
  release: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.55, p[2], 1], [0.8, p[2], 0.45]]),
  flash_back: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  flash_core: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  burst: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
/** Thin rings are ring meshes stood up to face the camera (a mesh ring lies flat in XZ), filled with a held full-alpha
 * cell of `disc`; `ring_hard` keeps a fixed thickness, which reads as a heavy band at this size. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const thinRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const STAND: [number, number, number] = [90, 0, 0];
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = (time = 0) => ({ loop: false, rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, speed: 0 });
const cycle = { loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: ORB_LIFE };

// Draw order (one order, emitter order): glow, contracting rings, inward motes, the orb from its outline in, stars.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Low glow behind the orb, the only soft layer: additive, about the orb's size.
    id: 'glow', phase: 'loop', ...at, ...cycle,
    size: 0.95, sizeOverLifetime: THROB,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  // Rings tightening into the orb: RINGS per cycle, evenly spaced, each living three spacings, so three are always in
  // flight and they speed up as they close in; each has an outline ring under it (no randomness, so the pair stays
  // aligned). They brighten as they tighten, so the charge builds toward the orb.
  ...(['ring_back', 'ring'] as const).map((id) => ({
    id, phase: 'loop' as const, ...at, loop: true, rate: 0, maxParticles: 4, speed: 0,
    bursts: Array.from({ length: RINGS }, (_, k) => ({ time: (k * PERIOD) / RINGS, count: 1 })),
    lifetime: RING_LIFE, size: 0.95, textureSheet: SOLID, rotation3d: STAND,
    sizeOverLifetime: [[0, 1], [0.4, 0.8], [0.75, 0.45], [1, 0.22]] as [number, number][],
    render: id === 'ring' ? thinRing(0.93, 0.975) : thinRing(0.91, 0.995),
  })),
  {
    // Motes: tapered streaks rushing inward from a sphere (negative speed = inward), head leading.
    id: 'motes', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 16, bursts: [], maxParticles: 10,
    lifetime: [0.3, 0.34], speed: -2.4, size: [0.38, 0.42], shape: { type: 'sphere', radius: 0.85 },
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.85, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // The orb: dark outline disc, saturated band, pale core; throbs twice per cycle.
    id: 'orb_back', phase: 'loop', ...at, ...cycle,
    size: 0.74, sizeOverLifetime: THROB,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'orb', phase: 'loop', ...at, ...cycle,
    size: 0.64, sizeOverLifetime: THROB,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'orb_inner', phase: 'loop', ...at, ...cycle,
    size: 0.52, sizeOverLifetime: COUNTER,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'orb_core', phase: 'loop', ...at, ...cycle,
    size: 0.38, sizeOverLifetime: THROB,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Small four-point stars pop around the orb and shrink away.
    id: 'stars', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 7, bursts: [], maxParticles: 6,
    lifetime: [0.26, 0.32], speed: [0.1, 0.3], size: [0.13, 0.17], rotation: [-30, 30], shape: { type: 'sphere', radius: 0.5 },
    sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: the orb pops in past full size and settles (scale pop), outlined.
    id: 'pop_back', phase: 'intro', ...at, ...once(),
    lifetime: INTRO + 0.03, size: 0.95,
    sizeOverLifetime: [[0, 0.2], [0.45, 1.35], [0.75, 0.6], [1, 0.63]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'intro', ...at, ...once(),
    lifetime: INTRO + 0.03, size: 0.8,
    sizeOverLifetime: [[0, 0.2], [0.45, 1.35], [0.75, 0.6], [1, 0.63]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Outro: the orb swells up white-hot for SWELL seconds (the charge peaks)...
  ...([['swell_back', 0.74], ['swell', 0.64], ['swell_core', 0.42]] as const).map(([id, size]) => ({
    id, phase: 'outro' as const, ...at, ...once(0), lifetime: SWELL + 0.03, size,
    sizeOverLifetime: [[0, 1], [0.7, 1.4], [0.88, 1.5], [1, 0.3]] as [number, number][],
    render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  })),
  // ...then snaps shut into a release pop, the brightest moment: a six-ray flash with a white core, an outlined
  // ring rushing outward and hot streaks thrown out on all sides; they fade out over the last frames.
  ...(['release_back', 'release'] as const).map((id) => ({
    id, phase: 'outro' as const, ...at, ...once(SWELL + 0.04),
    lifetime: 0.4, size: 1.1, textureSheet: SOLID, rotation3d: STAND,
    sizeOverLifetime: [[0, 0.2], [0.3, 0.75], [1, 1.1]] as [number, number][],
    render: id === 'release' ? thinRing(0.87, 0.97) : thinRing(0.85, 0.99),
  })),
  {
    id: 'burst', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: SWELL + 0.04, count: 12 }],
    maxParticles: 12, lifetime: [0.52, 0.6], speed: [2.2, 2.7], size: [0.42, 0.5], shape: { type: 'sphere', radius: 0.15 },
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  ...(['flash_back', 'flash', 'flash_core'] as const).map((id) => ({
    id, phase: 'outro' as const, ...at, ...once(SWELL),
    lifetime: 0.3, size: id === 'flash_back' ? 1.7 : id === 'flash' ? 1.45 : 0.7,
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.55, 0.8], [1, 0]] as [number, number][],
    render: {
      mode: 'billboard' as const, texture: (id === 'flash_core' ? 'disc' : 'flash') as 'disc' | 'flash',
      blend: 'alpha' as const, intensity: 1,
    },
  })),
];

export default defineEffect({
  id: 'cast/precast',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
