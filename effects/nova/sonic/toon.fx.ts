// nova/sonic, toon (damage tier): stacked rings of warped air burst out from the caster. Anticipation: a dark-backed
// ring tightens in on a small disc at the caster's feet that squashes twice (the wind-up). Impact: a one-frame star
// flash at the caster; three flat rings snap out past their reach and settle, each over a dark backing band so they
// read on light ground: a wide one on the ground (the damage edge, the brightest shape), a smaller one rising to
// waist height and a smaller one still rising above it, so the rings stack into a cone of air. A second ground ring
// follows. Swirl arcs (pieces of rings at random turns) fly up and out with them, streak sparks shoot out. Hold: the
// rings keep travelling outward, ease out, step down in value. Dissipation: rings drop to half alpha and go, wind
// dust puffs left at the edge shrink out in steps, a ground mark under it all fades last. One look, recoloured per
// element; neutral has no dust (clean sparks and rings only). Elevated rig view. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
type Tex = 'disc' | 'star' | 'puff' | 'flash' | 'streak';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const FLATR = (texture: Tex, order?: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

/** A held full-alpha cell of `disc`: flat fill for meshes. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Flat ring mesh (radii in metres at size 1), lying in the ground plane. */
const flatRing = (inner: number, outer: number, order = -1) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
/** Flat tapered arc of a ring around the particle (a swirl line). */
const flatArc = (radius: number, width: number, deg: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1,
});

/** Ground ring reach (m) at size 1. */
const REACH = 1.5;
const DUR = 1.3;
const CY = 0.4; // flash height above the ground

/** Rings: snap out past their size, squash back, then keep travelling outward with an ease-out. */
const TRAVEL: [number, number][] = [[0, 0.08], [0.1, 0.78], [0.16, 0.66], [0.22, 0.7], [0.5, 0.88], [0.8, 1], [1, 1.04]];
const TRAVEL2: [number, number][] = [[0, 0.08], [0.12, 0.72], [0.19, 0.62], [0.26, 0.66], [0.55, 0.86], [0.8, 0.97], [1, 1.02]];

const CL = 0.04; // carrier life
/** An invisible carrier that rises to height `y` and fires `subs` there (burst time phase-relative). */
const carrier = (id: string, phase: Emitter['phase'], time: number, y: number, subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry([0, y, 0], CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc'),
});

/** One stacked ring: a dark backing band and the light band on it, rising on `vy` against `g` (eases to a stop). */
const ring = (id: string, delay: number, life: number, scale: number, vy: number, g: number, curve: [number, number][]): Emitter[] => {
  const motion = { phase: 'impact' as const, lifetime: life, size: scale, bursts: [{ time: delay, count: 1 }], velocity: [0, vy, 0] as [number, number, number], gravity: g, textureSheet: SOLID, sizeOverLifetime: curve };
  return [
    em({ id: `${id}_back`, ...motion, render: flatRing(REACH * 0.8, REACH * 1.05) }),
    em({ id, ...motion, render: flatRing(REACH * 0.85, REACH) }),
  ];
};

const emitters: Emitter[] = [
  // Ground mark: a flat star of darker air-tint pressed into the ground, under everything, fades last in steps.
  em({
    id: 'scorch', phase: 'impact', lifetime: DUR - 0.22, size: REACH * 1.5, rotation: 15,
    sizeOverLifetime: [[0, 0.2], [0.06, 1.05], [0.12, 1], [1, 0.92]], render: FLATR('flash', -2),
  }),
  // ---- Anticipation: a ring tightens in on a small disc that squashes twice.
  em({
    id: 'tell_ring_back', phase: 'anticipation', lifetime: 0.2, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.15]], render: flatRing(REACH * 0.62, REACH * 0.76),
  }),
  em({
    id: 'tell_ring', phase: 'anticipation', lifetime: 0.2, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.15]], render: flatRing(REACH * 0.65, REACH * 0.73),
  }),
  em({
    id: 'tell_core_back', phase: 'anticipation', lifetime: 0.2, size: 0.85,
    sizeOverLifetime: [[0, 0.5], [0.2, 1.05], [0.4, 0.8], [0.6, 1.15], [0.8, 0.75], [1, 1.25]], render: FLATR('disc', -1),
  }),
  em({
    id: 'tell_core', phase: 'anticipation', lifetime: 0.2, size: 0.62,
    sizeOverLifetime: [[0, 0.5], [0.2, 1.05], [0.4, 0.8], [0.6, 1.15], [0.8, 0.75], [1, 1.25]], render: FLATR('disc', -1),
  }),
  // ---- Impact: stacked rings, back to front (ground first, the highest last: nearest the elevated camera).
  ...ring('ring_lo', 0, 0.86, 1, 0, 0, TRAVEL),
  ...ring('ring2', 0.14, 0.92, 0.72, 0, 0, TRAVEL2),
  ...ring('ring_mid', 0.03, 0.72, 0.74, 1.7, 2.3, TRAVEL),
  ...ring('ring_hi', 0.06, 0.62, 0.5, 2.7, 3.1, TRAVEL),
  // Swirl lines: ring arcs at random turns, rising and widening with the stack.
  em({
    id: 'swirl_lo', phase: 'impact', lifetime: [0.55, 0.65], size: 1, maxParticles: 4, bursts: [{ time: 0.02, count: 3 }],
    rotation3d: [0, [0, 360], 0], velocity: [0, 0.9, 0], gravity: 1.4, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.2], [0.12, 0.95], [0.2, 0.85], [0.6, 1.1], [1, 1.25]], render: flatArc(REACH * 0.9, 0.12, 80),
  }),
  em({
    id: 'swirl_hi', phase: 'impact', lifetime: [0.5, 0.6], size: 0.75, maxParticles: 4, bursts: [{ time: 0.05, count: 3 }],
    rotation3d: [0, [0, 360], 0], velocity: [0, 2.2, 0], gravity: 2.6, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.2], [0.12, 0.95], [0.2, 0.85], [0.6, 1.1], [1, 1.25]], render: flatArc(REACH * 0.9, 0.12, 70),
  }),
  // Wind dust: lobed puffs thrown out flat, they land at once and slide out to the ground ring's edge (hidden while
  // they fall), grow, then shrink out in steps after the rings are gone.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.9, 0.98], size: [0.3, 0.4], speed: [4.4, 4.9], maxParticles: 14, rotation: [0, 360],
    bursts: [{ time: 0.06, count: 11 }], shape: { type: 'sphere', radius: 0.3 }, gravity: 200,
    collision: { plane: 'ground', bounce: 0, dampen: 0.06, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0], [0.16, 0], [0.24, 1.15], [0.3, 1], [0.7, 1.1], [0.84, 0.75], [1, 0.35]], render: R('puff', 1),
  }),
  // Sparks shoot out low.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.12, 0.17], speed: [5.5, 7.5], maxParticles: 20,
    bursts: [{ time: 0, count: 16 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 1.4, 0],
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Flash at the caster: a dark star behind a light star, one frame, then gone.
  carrier('flash_seed', 'impact', 0, CY, ['flash_back', 'flash']),
  em({ id: 'flash_back', sub: true, lifetime: 0.08, size: 1.75, rotation: 30, sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.8]], render: R('flash', 3) }),
  em({ id: 'flash', sub: true, lifetime: 0.08, size: 1.3, rotation: 0, sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.7]], render: R('flash', 4) }),
];

const look = (p: Palette, dust: boolean): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    scorch: bandsAt([[0, p[1], 0.6], [0.45, p[1], 0.42], [0.72, p[1], 0.25], [0.9, p[1], 0.1]]),
    tell_ring_back: bandsAt([[0, p[0], 1]]),
    tell_ring: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
    tell_core_back: bandsAt([[0, p[0], 1]]),
    tell_core: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.6, p[4], 1]]),
    ring_lo_back: bandsAt([[0, p[0], 1], [0.9, p[0], 0.45]]),
    ring_lo: bandsAt([[0, p[4], 1], [0.16, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 0.7]]),
    ring2_back: bandsAt([[0, p[0], 1], [0.9, p[0], 0.45]]),
    ring2: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.72, p[1], 1], [0.9, p[1], 0.45]]),
    ring_mid_back: bandsAt([[0, p[0], 1], [0.88, p[0], 0.45]]),
    ring_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.72, p[1], 1], [0.88, p[1], 0.45]]),
    ring_hi_back: bandsAt([[0, p[0], 1], [0.88, p[0], 0.45]]),
    ring_hi: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 1], [0.88, p[1], 0.45]]),
    swirl_lo: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.5]]),
    swirl_hi: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.5]]),
    dust: dust ? bandsAt([[0, p[2], 1], [0.55, p[1], 1], [0.84, p[1], 0.55]]) : HIDDEN,
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[1], 1]]),
    flash_seed: HIDDEN,
    flash_back: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
  return g;
};

const LOOKS: Record<string, Record<string, Gradient>> = {
  wind: look(RAMPS.wind!, true),
  neutral: look(RAMPS.neutral!, false),
};

export default defineEffect({
  id: 'nova/sonic',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOKS.wind![e.id]! })),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 26, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
