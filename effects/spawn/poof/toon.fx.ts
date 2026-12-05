// spawn/poof, toon, neutral: a thing appears with a cartoon "poof" (basic intensity). Anticipation: a few small puffs are
// sucked in to the spot. Impact: a thin white pop streak (the stretch of the squash and stretch), a
// thin ground ring snaps out, and a ball of lobed puffs bursts up and out and breaks apart within a few frames, so the thing
// that appeared is visible almost at once; a few clean sparks fly up. Dissipation: the puffs shrink away (toon
// puffs shrink rather than fade), small wisps rise last. Two-tone puffs: a darker cool-slate under-layer (the one faint
// accent hue, also on the sparks) and a mid-grey top layer, pale only for its first frame plus a few small pale caps,
// so mid greys carry the mass, the cloud reads on light ground and white stays a thin core. Elevated rig view, so the ground ring reads as a ring.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The one accent: a muted cool slate (light, mid), only in the under-puffs and the sparks. */
const S = ['#a2abbb', '#727c8f'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T0 = 0.1; // anticipation end: the pop
const END = 0.85;
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A thin flat ground ring (radius 1 at size 1). */
const groundRing = (inner: number, outer: number) =>
  ({ mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' }) as const;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', ...o,
});
/** Puff size: pops past full size, holds, then shrinks away. */
const PUFF: [number, number][] = [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.7, 0.8], [1, 0]];

const emitters: Emitter[] = [
  // Anticipation: small light puffs sucked in from a ring around the spot, rising to its middle.
  em({
    id: 'suck', phase: 'anticipation', lifetime: T0, size: [0.14, 0.18], speed: -6, maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'circle', radius: 0.6 }, velocity: [0, 4, 0],
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.5, P[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Impact: thin ground ring snapping out (mid-grey under light).
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.3, size: 1.05, textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.55, P[1], 0.75], [0.8, P[1], 0.45]]),
    sizeOverLifetime: [[0, 0.2], [0.35, 0.9], [1, 1.05]],
    render: groundRing(0.97, 1.05),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 1.05, textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.15, P[3], 1], [0.55, P[2], 0.7]]),
    sizeOverLifetime: [[0, 0.2], [0.35, 0.9], [1, 1.05]],
    render: groundRing(0.93, 0.98),
  }),
  // The cloud: under-layer first (bigger, mid grey, lower), then the light top layer.
  em({
    id: 'cloud_back', phase: 'impact', lifetime: [0.56, 0.66], size: [0.66, 0.78], speed: [0.9, 1.4], maxParticles: 10,
    rotation: [0, 360], bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 2.1, 0],
    gravity: 3,
    colorOverLifetime: bandsAt([[0, S[0], 1], [0.1, S[1], 1]]),
    sizeOverLifetime: PUFF,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'cloud', phase: 'impact', lifetime: [0.5, 0.6], size: [0.4, 0.5], speed: [0.9, 1.3], maxParticles: 10,
    rotation: [0, 360], bursts: [{ time: 0.01, count: 9 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 2.4, 0],
    gravity: 3,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.07, P[2], 1]]),
    sizeOverLifetime: PUFF,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Highlight caps: a few small pale puffs on the top of the cloud (the light side), shrinking away first.
  em({
    id: 'caps', phase: 'impact', lifetime: [0.26, 0.32], size: [0.16, 0.2], speed: [0.8, 1.1], maxParticles: 5,
    rotation: [0, 360], bursts: [{ time: 0.02, count: 4 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 2.9, 0],
    gravity: 3,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // The pop: a thin white streak shooting up through the middle (stretched along its rise), gone in ~2 frames.
  em({
    id: 'pop', phase: 'impact', lifetime: 0.1, size: 0.16, velocity: [0, 7, 0],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.11, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Clean sparks thrown up and out.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.3, 0.42], size: [0.06, 0.08], speed: [2.4, 3.4], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 2.6, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.3, S[0], 1], [0.65, S[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Dissipation: two or three small wisps rise off the spot and shrink away last.
  em({
    id: 'wisps', phase: 'dissipation', lifetime: [0.5, 0.58], size: [0.26, 0.32], speed: [0.2, 0.4], maxParticles: 4,
    rotation: [0, 360], bursts: [{ time: 0.0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.6, 0],
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, S[1], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'spawn/poof',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T0 },
    { name: 'impact', start: T0, end: 0.25 },
    { name: 'dissipation', start: 0.25, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
