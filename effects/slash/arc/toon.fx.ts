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
    windup_outline: bandsAt([[0, ink, 0.9]]),
    windup: bandsAt([[0, p[2], 0.9]]),
    puffs: bandsAt([[0, p[2], 0.75], [0.4, p[1], 0.6], [0.8, p[1], 0.3]]),
    outline: bandsAt([[0, ink, 1]]),
    body: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]),
    edge: bandsAt([[0, hot, 1], [0.35, warm, 1]]),
    ring_outline: bandsAt([[0, ink, 1], [0.5, ink, 0.6]]),
    ring: bandsAt([[0, warm, 1], [0.5, p[2], 0.85]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.physical!;

/** Swing radius: a little short of |to - from| (2.8 on the rig), so the whole crescent is in front of the attacker and
 * its apex lands just before the target, under the contact flash. */
const REACH = 2.6;
/** Degrees the swing plane is stood up from the ground plane (90 = facing the camera); less reads as a sweep. */
const LEAN = 84;
/** Degrees of arc the blade covers at contact, ending just past the target. */
const ARC = 100;
/** Swing plane (Euler XYZ, degrees) at contact, and further up the swing for the wind-up. */
const TILT: [number, number, number] = [LEAN, 0, 0];
const WINDUP: [number, number, number] = [LEAN, 45, 0];
/** The wind-up runs on a tighter radius so it stays in the rig frame. */
const WINDUP_R = 2.2;

const arcMesh = (width: number, arc: number, radius = REACH) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 56 });
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0, size: 1 });
/** The contact blade: held still ~3 frames, then a slight drift outward as it dissolves. */
const hold: [number, number][] = [[0, 0.97], [0.15, 1], [1, 1.02]];

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: puffs (puff), blade bands (disc-masked crescent meshes, outline → body → edge), rings, flash stars, sparks.
const emitters: Emitter[] = [
  {
    // Puffs: a few small lobed puffs left hanging along the end of the cut, the last layer to go.
    id: 'puffs', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.5, 0.62], speed: [0.3, 0.6], size: [0.34, 0.46], bursts: [{ time: 0.04, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.7, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind-up: a thin dark-outlined crescent higher up the arc, coming down, head first.
    id: 'windup_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.1, rotation3d: [WINDUP[0], WINDUP[1], WINDUP[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.5, 38, WINDUP_R), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.1, rotation3d: [WINDUP[0], WINDUP[1], WINDUP[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.36, 36, WINDUP_R - 0.04), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The blade smear at contact, outline band: the widest, darkest crescent.
    id: 'outline', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.46, rotation3d: [TILT[0], TILT[1], TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: hold,
    render: { mode: 'mesh', mesh: arcMesh(0.95, ARC + 4), texture: 'disc', blend: 'alpha', intensity: 1, material: 'cut' },
  },
  {
    // Mid band: the element's saturated colour.
    id: 'body', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.43, rotation3d: [TILT[0], TILT[1], TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: hold,
    render: { mode: 'mesh', mesh: arcMesh(0.8, ARC, REACH - 0.05), texture: 'disc', blend: 'alpha', intensity: 1, material: 'cut' },
  },
  {
    // Leading edge: a thin near-white band on the outside of the arc, the brightest value; erodes first.
    id: 'edge', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.3, rotation3d: [TILT[0], TILT[1], TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: hold,
    render: { mode: 'mesh', mesh: arcMesh(0.3, ARC - 6, REACH - 0.08), texture: 'disc', blend: 'alpha', intensity: 1, material: 'cut' },
  },
  {
    // Contact ring, outline band behind: snaps out at the target.
    id: 'ring_outline', phase: 'impact', anchor: 'target', aim: true, ...once(0.01),
    lifetime: 0.2, size: 1.3,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', aim: true, ...once(0.01),
    lifetime: 0.2, size: 1.2,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Contact flash: a banded four-point star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.12, size: 1.35, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.12, size: 1.15, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks thrown off the contact along the swing, falling and skipping off the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.25, 0.4], speed: [1.6, 3], size: [0.05, 0.07], bursts: [{ time: 0, count: 10 }],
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
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  materials: {
    // Stepped break-up from the tail: a hard noise threshold rising over the blade's life (no soft edge, toon).
    cut: {
      nodes: [
        { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 1, seed: 5 },
        { node: 'dissolve', from: 0, to: 0.85, edge: 0, edgeColor: '#000000' },
      ],
    },
  },
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
