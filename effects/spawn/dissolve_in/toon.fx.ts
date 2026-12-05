// spawn/dissolve_in, toon: a unit appears (basic intensity). Anticipation: a rune circle opens flat on the ground and
// sparkle motes rush in. Then a unit-sized stand-in silhouette (a tall hard capsule) assembles from hard noise chunks,
// a dark outline band leading, a bright rim band next, the body last; when it is whole it pops (a banded star flash and a
// hard ring) and hands over to the unit, and sparkles rise off the spot. Short, so the entrance does not hide the unit
// for long. One look, recoloured per element from its taxonomy ramp (arcane, plus neutral).
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own dissolve shader. Light-background read: alpha-blended flat bands with the element's darkest
// stop as the outline band; the only additive layer is a small low glow. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `body` is the stand-in's own flat colour per element. */
const RAMPS: Record<string, { p: Palette; body: string }> = {
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], body: '#3e2a66' },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], body: '#56565e' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Last band steps down, then fades to nothing at the end of life (no pop-off). */
const fadeOut = (g: Gradient): Gradient => [...g.slice(0, -1), { ...g[g.length - 1]!, a: 0 }];

const look = ({ p, body }: { p: Palette; body: string }): Record<string, Gradient> => ({
  rune: fadeOut(bandsAt([[0, p[2], 0.95], [0.7, p[1], 0.8], [0.8, p[1], 0.55], [0.9, p[1], 0.3]])),
  rune_star: fadeOut(bandsAt([[0, p[1], 0.9], [0.7, p[0], 0.7], [0.8, p[0], 0.5], [0.9, p[0], 0.25]])),
  whole_outline: fadeOut(bandsAt([[0, p[0], 1], [0.6, p[0], 0.7]])),
  whole: fadeOut(bandsAt([[0, p[2], 1], [0.2, p[1], 1], [0.6, p[1], 0.7]])),
  glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.5, color: p[2], a: 0.2 }, { t: 1, color: p[2], a: 0.3 }],
  outline: bandsAt([[0, p[0], 1]]),
  rim: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  body: bandsAt([[0, body, 1], [0.8, p[1], 1], [0.92, p[3], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.6, p[3], 1]]),
  motes: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  sparkles: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.arcane!;

const BUILD = 0.55; // how long the silhouette takes to assemble; it pops at the end of it
const T0 = 0.18; // anticipation end: assembly starts
/** The stand-in: a disc sprite stretched along a tiny downward drift (length = size + speed x stretch). */
const capsule = (size: number, material: string): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: BUILD,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  render: { mode: 'stretched', stretch: 105, texture: 'disc', blend: 'alpha', intensity: 1, material },
});
const pop = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0 } as const;

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: ground rune (ring, flash masks), glow, capsule bands (outline → rim → body), ring, star flash and sparkles.
const emitters: Emitter[] = [
  {
    // Rune circle flat on the ground: opens first, fades after the pop.
    id: 'rune', phase: 'anticipation', anchor: 'source', ...pop,
    lifetime: 1.05, size: 2.0, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.05], [0.22, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'rune_star', phase: 'anticipation', anchor: 'source', ...pop, bursts: [{ time: 0.03, count: 1 }],
    lifetime: 1.0, size: 1.65, rotation: 30, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.05], [0.22, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow building up behind the silhouette: additive, smaller than it.
    id: 'glow', phase: 'impact', anchor: 'source', ...pop,
    lifetime: BUILD, size: 1.5, velocity: [0, 1.6, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  // Three copies of the capsule with the same noise, assembling: the outline fills in first, the rim next, the body last,
  // so a dark band and a bright band lead every front.
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.84, 'build_early') } as Emitter,
  { id: 'rim', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.8, 'build_mid') } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.76, 'build') } as Emitter,
  // The finished unit holds through the pop and fades out over the tail (stand-in only; no dissolve noise).
  { id: 'whole_outline', phase: 'dissipation', anchor: 'source', colorOverLifetime: [], ...capsule(0.84, 'x'), lifetime: 0.47,
    render: { mode: 'stretched', stretch: 105, texture: 'disc', blend: 'alpha', intensity: 1 } } as Emitter,
  { id: 'whole', phase: 'dissipation', anchor: 'source', colorOverLifetime: [], ...capsule(0.76, 'x'), lifetime: 0.47,
    render: { mode: 'stretched', stretch: 105, texture: 'disc', blend: 'alpha', intensity: 1 } } as Emitter,
  {
    // The pop when the unit is whole: a hard ring at body height snapping out.
    id: 'ring_outline', phase: 'dissipation', anchor: 'source', ...pop,
    lifetime: 0.22, size: 1.95, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'dissipation', anchor: 'source', ...pop,
    lifetime: 0.22, size: 1.82, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation: sparkle motes rush in from a wide sphere (negative speed = inward) while the rune opens.
    id: 'motes', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: T0, speed: -4.5, size: [0.14, 0.2], bursts: [{ time: 0, count: 9 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', velocity: [0, 3.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // The pop: a banded star flash with an outline, at the silhouette's middle (carried up by its drift), ~2 frames.
    id: 'flash_outline', phase: 'dissipation', anchor: 'source', ...pop,
    lifetime: 0.12, size: 1.7, velocity: [0, 7.5, 0], rotation: 8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'dissipation', anchor: 'source', ...pop,
    lifetime: 0.12, size: 1.45, velocity: [0, 7.5, 0], rotation: 8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparkles rising off the spot after the pop: the quiet tail.
    id: 'sparkles', phase: 'dissipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.35, 0.5], speed: [0.6, 1.2], size: [0.22, 0.32], bursts: [{ time: 0, count: 8 }], rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 2.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy; only the threshold timing differs (earlier copies fill in earlier). The threshold falls
 * over the particle's age, so chunks appear; noise below 0.12 is rare, so each copy is whole a little before its end. */
const noise = { node: 'noise' as const, scale: 0.9, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 9 };
const build = (from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'spawn/dissolve_in',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T0 },
    { name: 'impact', start: T0, end: T0 + BUILD },
    { name: 'dissipation', start: T0 + BUILD, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  materials: {
    build: build(1, 0.02),
    build_mid: build(0.85, 0),
    build_early: build(0.75, 0),
  },
});
