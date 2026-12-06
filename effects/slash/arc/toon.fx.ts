// slash/arc, toon: a blade swing from `from` toward `to` (the contact point); the crescent is centred on the attacker
// and its apex lands just short of the target. Anticipation: a thin
// dark wind-up crescent higher up the same arc. Impact: a fat crescent smear in three flat bands (a dark outline band,
// the element's saturated mid band, a near-white edge) lands on the target, holds ~3 frames, then breaks up in a stepped
// dissolve from its tail; a banded star flash and a hard ring pop at the contact point, sparks are thrown off and fall,
// and a few small lobed puffs hang behind. One look, recoloured per element from its taxonomy ramp (physical, fire,
// lightning, ice, dark, holy, plus neutral); dark inverts the value order (a black blade edged in lilac).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; there is no
// additive layer. Numbers are art, tuned by eye on the factory renders; none is a target.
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

const look = (p: Palette, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    windup: bandsAt([[0, ink, 0.8]]),
    puffs: bandsAt([[0, p[2], 0.75], [0.4, p[1], 0.6], [0.8, p[1], 0.3]]),
    outline: bandsAt([[0, ink, 1]]),
    body: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]),
    lead: bandsAt([[0, hot, 1]]),
    ring_outline: bandsAt([[0, ink, 1], [0.5, ink, 0.6]]),
    ring: bandsAt([[0, warm, 1], [0.5, p[2], 0.85]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.physical!;

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Rig: from/to are 2 units apart (spec/render-rig.json), so the apex lands at ~1.9, just short of the target. */
const REACH = 1.9;
const LEAN = 84;
/** The blade is ONE long thin arc (a single crescent mesh), redrawn at STEPS yaw angles a frame apart, each copy living
 * about two frames: cel animation of one stroke sweeping across the target, not several shapes. */
const STEPS = 4;
const STEP_DT = 0.045;
const YAW_FROM = 28;
const YAW_TO = -28;
const SEG_ARC = 120;
const yawAt = (i: number) => YAW_FROM + (YAW_TO - YAW_FROM) * (i / (STEPS - 1));
const arcMesh = (width: number, arc: number, radius = REACH) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 96 });
const BLADE_PARTS = [
  { id: 'outline', width: 0.66, arc: SEG_ARC + 8, radius: REACH + 0.03, life: 0.13 },
  { id: 'body', width: 0.52, arc: SEG_ARC, radius: REACH, life: 0.12 },
  { id: 'lead', width: 0.2, arc: SEG_ARC - 14, radius: REACH - 0.04, life: 0.06 },
];
const blade = (i: number): Emitter[] =>
  BLADE_PARTS.map((q) => ({
    id: `${q.id}_${i}`, phase: 'impact' as const, anchor: 'source' as const, aim: true, ...once(i * STEP_DT),
    lifetime: q.life, size: 1, rotation3d: [LEAN, yawAt(i), 0] as [number, number, number],
    shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.95], [0.2, 1.03], [1, 1]] as [number, number][],
    render: { mode: 'mesh' as const, mesh: arcMesh(q.width, q.arc, q.radius), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  }));
const SWING_FROM = -28;
const SIZE = 5;
/** Gradients per step: `outline` -> `outline_0`, `outline_1`, ... */
const fan = (g: Record<string, Gradient>): Record<string, Gradient> => ({
  ...Object.fromEntries(Object.entries(g).filter(([k]) => !BLADE_PARTS.some((q) => q.id === k))),
  ...Object.fromEntries(Array.from({ length: STEPS }, (_, i) => BLADE_PARTS.map((q) => [`${q.id}_${i}`, g[q.id]!])).flat()),
});

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: puffs (puff), blade bands (disc-masked crescent meshes, outline → body → edge), rings, flash stars, sparks.
const emitters: Emitter[] = [
  {
    // Puffs: a few small lobed puffs left hanging along the end of the cut, the last layer to go.
    id: 'puffs', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.5, 0.62], speed: [0.3, 0.6], size: [0.34, 0.46], bursts: [{ time: 0.1, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.7, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind-up: a small dark crescent raised on the wind-up side, one beat before the swing.
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.02),
    lifetime: 0.08, size: 1, rotation3d: [LEAN, YAW_FROM + 22, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [1, 1.05]],
    render: { mode: 'mesh', mesh: arcMesh(0.26, 110, REACH), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...Array.from({ length: STEPS }, (_, i) => blade(i)).flat(),
  {
    // Contact ring, outline band behind: snaps out at the target.
    id: 'ring_outline', phase: 'impact', anchor: 'target', aim: true, ...once(0.11),
    lifetime: 0.1, size: 1.3,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', aim: true, ...once(0.11),
    lifetime: 0.1, size: 1.2,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Contact flash: a banded four-point star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', aim: true, ...once(0.1),
    lifetime: 0.12, size: 1.35, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', aim: true, ...once(0.1),
    lifetime: 0.12, size: 1.15, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks thrown off the contact along the swing, falling and skipping off the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.25, 0.4], speed: [1.6, 3], size: [0.05, 0.07], bursts: [{ time: 0.11, count: 10 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.3, 1.2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'slash/arc',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.75,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 0.75 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
