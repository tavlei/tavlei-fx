// beam/spiral, toon (arcane, water; damage): two strands twist round a core into a helix as the beam reaches out.
// Anticipation: a ring contracts onto the hand and sparkles gather into a charge orb that squashes in. Release: the
// beam reaches out in four snaps (the helix strands wound tight and fat, then settling) and strikes the target with a
// star flash and a sparkle burst. Hold: a flat three-band core (dark sleeve, mid band, near-white heart) inside two
// hard-edged helix ribbons that turn and flow toward the target (a darker inner wall seen through the gaps, a pale
// streak on each near ribbon); the end point repeats a small hit on twos: a pulsing orb, rings popping out and sparkles
// thrown back. Dissipation: the strands unwind thin and vanish, the core cuts out from the outside in, the last rings
// and sparkles fade. Alpha-blended flat bands with dark outer bands, so it reads on a light background; no additive
// layers. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Strands and core are procedural cylinder meshes from the source along the aimed +X axis (the rig's from/to span).
// The strands use the code-drawn swirl-stripe flipbooks (tools/textures/procedural/whirl_stripes.py): a cell wraps the
// whole cylinder with two stripes, so each stripe is a helix and the frames turn it.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const SPAN = 2.0; // the rig's from/to span
const CORE_SPAN = 2.2; // plus the disc mask's rounded ends
const ANT = 0.28;
const REL = 0.16;
const HOLD = 1.0;
const DIS = 0.46;
const T_HOLD = ANT + REL;
const T_DIS = T_HOLD + HOLD;
const STEP = 1 / 12;

/** Dissipation steps `[start, core width, strand width]`: the beam collapses to a hairline over three frames. */
const OFF: [t0: number, core: number, strand: number][] = [[0, 0.8, 0.7], [0.12, 0.55, 0.48], [0.24, 0.32, 0.28], [0.34, 0.14, 0.12]];
const OFF_END = 0.42;
const offLife = (i: number) => (i + 1 < OFF.length ? OFF[i + 1]![0] : OFF_END) - OFF[i]![0] + 0.01;

const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
/** The stripe sheets: 64 frames shift the helix by one stripe period; 96 fps makes it flow toward the target. */
const turning = { cols: 8, rows: 8, mode: 'fps' as const, fps: 96, startFrame: 0 };

const tube = (r0: number, r1: number, h: number, segments = 64) => ({ procedural: 'cone' as const, radiusBottom: r0, radiusTop: r1, height: h, segments });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };
const one = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'local' as const } as const;

type Layer = Omit<Emitter, 'colorOverLifetime'>;

/** Strand radii at the source and at the target: the helix opens a little as it reaches out. */
const SR0 = 0.15;
const SR1 = 0.23;
type Strand = { id: string; kind: 'wide' | 'thin'; scale: number; far: boolean; order: number };
const STRANDS: Strand[] = [
  { id: 'strand_far', kind: 'wide', scale: 0.97, far: true, order: 0 },
  { id: 'strand', kind: 'wide', scale: 1, far: false, order: 4 },
  { id: 'strand_streak', kind: 'thin', scale: 1.02, far: false, order: 4 },
];
const strandRender = (s: Strand, k: number, h: number, tip = 1): Emitter['render'] => ({
  mode: 'mesh', mesh: tube(SR0 * s.scale * k, SR1 * s.scale * k * tip, h), texture: STRIPES(s.kind), blend: 'alpha', intensity: 1,
  cull: s.far ? 'front' : 'back', order: s.order,
});
/** Release: the helix reaches out in four snaps, wound fat, each stage held one step. */
const REACH: [len: number, fat: number][] = [[0.3, 1.5], [0.58, 1.35], [0.84, 1.2], [1, 1.1]];
const strandLayers = (s: Strand): Layer[] => [
  ...REACH.map(([len, fat], i): Layer => ({
    id: `${s.id}_reach${i}`, phase: 'release', ...along, ...one, maxParticles: 1,
    lifetime: REL / REACH.length + 0.01, size: 1, bursts: [{ time: (i * REL) / REACH.length, count: 1 }],
    // The reaching head tapers in, so it ends on the core's rounded tip instead of a flat cut.
    textureSheet: turning, render: strandRender(s, fat, SPAN * len, i < REACH.length - 1 ? 0.55 : 1),
  })),
  {
    id: s.id, phase: 'hold', ...along, ...one, maxParticles: 1,
    lifetime: HOLD + 0.02, size: 1, bursts: [{ time: 0, count: 1 }], textureSheet: turning, render: strandRender(s, 1, SPAN),
  },
  // Dissipation: the strands unwind thinner step by step and vanish.
  ...OFF.map(([t0, , k], i): Layer => ({
    id: `${s.id}_off${i}`, phase: 'dissipation', ...along, ...one, maxParticles: 1,
    lifetime: offLife(i), size: 1, bursts: [{ time: t0, count: 1 }], textureSheet: turning, render: strandRender(s, k, SPAN),
  })),
];

/** One band of the core: snaps on fat, holds with a stepped on-twos flicker, cuts out (outer band first). */
const coreBand = (id: string, r: number, order: number): Layer[] => [
  // Release: the core reaches with the strands and pokes a little past their end, so the head reads as a stepped
  // rounded cap (the disc mask rounds its tip) instead of a flat cut.
  ...REACH.map(([len], i): Layer => ({
    id: `${id}_snap${i}`, phase: 'release', ...along, ...one, maxParticles: 1,
    lifetime: REL / REACH.length + 0.01, size: 1, bursts: [{ time: (i * REL) / REACH.length, count: 1 }],
    render: { mode: 'mesh', mesh: tube(r * 1.6, r * 1.6, SPAN * len + (CORE_SPAN - SPAN)), texture: 'disc', blend: 'alpha', intensity: 1, order },
  })),
  {
    id, phase: 'hold', ...along, ...one, loop: true, maxParticles: 4,
    lifetime: STEP + 0.01, size: [0.9, 1.06], rate: 12, bursts: [{ time: 0, count: 1 }],
    render: { mode: 'mesh', mesh: tube(r, r, CORE_SPAN, 24), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  // Dissipation: all bands thin together (the heart stays the brightest), ending at the ring centre, no needle.
  ...OFF.map(([t0, k], i): Layer => ({
    id: `${id}_off${i}`, phase: 'dissipation', ...along, ...one, maxParticles: 1,
    lifetime: offLife(i), size: 1, bursts: [{ time: t0, count: 1 }],
    render: { mode: 'mesh', mesh: tube(r * k, r * k, SPAN, 24), texture: 'disc', blend: 'alpha', intensity: 1, order },
  })),
];

/** Concentric discs on twos (outline, body, heart): the orb at the source or the end point. */
const orb = (id: string, phase: Emitter['phase'], anchor: Emitter['anchor'], r: number, loop: boolean, life: number, sol?: Emitter['sizeOverLifetime']): Layer[] =>
  ([['_back', 1], ['', 0.74], ['_core', 0.4]] as const).map(([suf, k]) => ({
    id: `${id}${suf}`, phase, anchor, ...one, loop, maxParticles: 4,
    lifetime: life, size: loop ? [r * k * 0.92, r * k * 1.05] : r * k, rate: loop ? 12 : 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: sol,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  }));

const layers: Layer[] = [
  // Anticipation: a ring contracts onto the hand, sparkles gather, and the charge orb squashes in and pops.
  {
    id: 'gather_ring', phase: 'anticipation', anchor: 'source', ...one, maxParticles: 1,
    lifetime: ANT, size: 1.3, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 1], [0.8, 0.25], [1, 0.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'gather', phase: 'anticipation', anchor: 'source', ...one, maxParticles: 12,
    lifetime: [0.2, 0.24], speed: [-3.2, -2.6], size: [0.1, 0.14], bursts: [{ time: 0, count: 6 }, { time: 0.05, count: 4 }],
    shape: { type: 'sphere', radius: 0.6 }, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  ...orb('charge', 'anticipation', 'source', 0.5, false, ANT, [[0, 0.2], [0.55, 0.9], [0.8, 0.7], [1, 1.25]]),
  // Release: the hand orb holds big while the beam reaches out, then settles into the hand flare.
  ...orb('grip', 'release', 'source', 0.55, false, REL + 0.01, [[0, 1.15], [1, 0.85]]),
  // Hold, back to front: the far wall of the helix, the core bands, the near ribbons and their streaks.
  ...strandLayers(STRANDS[0]!),
  ...coreBand('sleeve', 0.075, 1),
  ...coreBand('core', 0.05, 2),
  ...coreBand('heart', 0.022, 3),
  ...strandLayers(STRANDS[1]!),
  ...strandLayers(STRANDS[2]!),
  // Hand flare: the orb holds at the source and flickers on twos.
  ...orb('hand', 'hold', 'source', 0.42, true, STEP + 0.01),
  // End point: the hit repeats: a pulsing orb, rings popping out, sparkles thrown back.
  ...orb('hit', 'hold', 'target', 0.5, true, STEP + 0.01),
  {
    id: 'hit_rings', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 4,
    lifetime: 0.24, size: 0.95, rate: 5, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.4, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'hit_sparkles', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 24, space: 'world',
    lifetime: [0.3, 0.42], speed: [1.4, 2.2], size: [0.1, 0.15], rate: 36, bursts: [],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [-0.9, 0.5, 0], gravity: 3, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  // Strike: a star flash over a dark backing star and a burst of sparkles.
  {
    id: 'strike_back', phase: 'hold', anchor: 'target', ...one, maxParticles: 1, rotation: 12,
    lifetime: 0.16, size: 1.7, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 },
  },
  {
    id: 'strike', phase: 'hold', anchor: 'target', ...one, maxParticles: 1, rotation: 12,
    lifetime: 0.16, size: 1.25, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 },
  },
  {
    id: 'strike_sparkles', phase: 'hold', anchor: 'target', ...one, maxParticles: 20, space: 'world',
    lifetime: [0.4, 0.55], speed: [2.4, 3.4], size: [0.13, 0.18], bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [-0.8, 0.6, 0], gravity: 4, rotation: [0, 360],
    sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  },
  // Dissipation: the hand and end orbs shrink away, the end point's last ring shrinks in, a few sparkles fade.
  ...orb('hand_off', 'dissipation', 'source', 0.42, false, 0.3, [[0, 1], [0.4, 0.7], [0.75, 0.4], [1, 0.15]]),
  ...orb('hit_off', 'dissipation', 'target', 0.5, false, 0.4, [[0, 1], [0.5, 0.65], [1, 0.15]]),
  {
    id: 'last_ring', phase: 'dissipation', anchor: 'target', ...one, maxParticles: 1,
    lifetime: 0.44, size: 1.2, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0.6], [0.25, 1], [0.6, 0.7], [1, 0.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'last_sparkles', phase: 'dissipation', anchor: 'target', ...one, maxParticles: 10, space: 'world',
    lifetime: [0.35, 0.45], speed: [0.8, 1.4], size: [0.1, 0.13], bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [-0.4, 0.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
];

/** Colour per layer id (prefix match, longest first): outline bands dark, bodies mid, hearts near white. */
const look = (p: Palette): Record<string, Gradient> => {
  const flat = (c: string) => bandsAt([[0, c, 1]]);
  const by: [prefix: string, g: Gradient][] = [
    ['gather_ring', bandsAt([[0, p[1], 1], [0.5, p[2], 1]])],
    ['gather', bandsAt([[0, p[3], 1], [0.6, p[4], 1]])],
    ['strand_far', flat(p[1])],
    ['strand_streak', flat(p[4])],
    ['strand', flat(p[2])],
    ['sleeve', flat(p[1])],
    ['core', flat(p[3])],
    ['heart', flat(p[4])],
    ['charge_back', flat(p[1])], ['charge_core', flat(p[4])], ['charge', flat(p[3])],
    ['grip_back', flat(p[1])], ['grip_core', flat(p[4])], ['grip', flat(p[3])],
    ['hand_off_back', flat(p[1])], ['hand_off_core', flat(p[4])], ['hand_off', flat(p[2])],
    ['hit_off_back', flat(p[1])], ['hit_off_core', flat(p[4])], ['hit_off', flat(p[2])],
    ['hand_back', flat(p[1])], ['hand_core', flat(p[4])], ['hand', flat(p[2])],
    ['hit_back', flat(p[1])], ['hit_core', flat(p[4])], ['hit_rings', bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]])],
    ['hit_sparkles', bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.65, p[2], 1]])], ['hit', flat(p[2])],
    ['strike_back', bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]])],
    ['strike_sparkles', bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1]])],
    ['strike', bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]])],
    ['last_ring', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]])],
    ['last_sparkles', bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]])],
  ];
  const ids = layers.map((l) => l.id);
  const sorted = [...by].sort((a, b) => b[0].length - a[0].length);
  return Object.fromEntries(ids.map((id) => {
    const hit = sorted.find(([k]) => id === k || id.startsWith(`${k}_`));
    if (!hit) throw new Error(`no colour for ${id}`);
    return [id, hit[1]];
  }));
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.arcane!;

export default defineEffect({
  id: 'beam/spiral',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_DIS + DIS,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: ANT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: T_DIS + DIS },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: layers.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
