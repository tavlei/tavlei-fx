// beam/ray, toon: a broad, sustained magic ray from the caster to the target. Anticipation: a banded orb swells on the
// caster's hand while motes rush in. Release: the ray bursts across, popping wider than its hold width. Hold: a fat
// ray in three flat bands (dark outer sleeve, saturated mid, light core) that throbs on twos; hard rings ride along it
// from the caster to the target, sparkles drift off it, and the hit point repeats its hit (a star flare, ring pulses,
// sparks thrown back). Dissipation: the ray narrows band by band and the end flares pop off. Dark inverts the value
// order (near-black core, lilac rim), its "inverted glow". Numbers are art, tuned by eye on the factory renders; none is
// a target.
//
// The ray is a flat-shaded cylinder mesh from the source along the aimed +X axis (the rig's from/to span).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Tube length (m): the rig's 2 m from/to span plus the disc mask's rounded ends (the mask covers ~90 % of the uv length). */
const SPAN = 2.2;
const HOLD = 1.1; // seconds the ray stays on
const T_REL = 0.35;
const T_HOLD = T_REL + 0.14;
const T_OFF = T_HOLD + HOLD;

/** A flat-shaded cylinder along the aimed +X axis. rotation3d (XYZ): z -90 lays the cone's +Y along +X, x 90 turns it
 * about its own axis so the camera sees the middle of the `disc` mask's u range (straight edges, rounded ends). */
const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: SPAN, segments: 24 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };

type Look = { p: Palette; outer: string; mid: string; core: string; hot: string; ink: string };
const look = (p: Palette, invert: boolean): Look =>
  invert
    ? { p, outer: p[3], mid: p[2], core: p[0], hot: p[4], ink: p[0] }
    : { p, outer: p[1], mid: p[2], core: p[4], hot: p[4], ink: p[0] };

/** One band of the ray: bursts on wide, throbs on twos while held, narrows and goes. Width changes are separate
 * tubes (a mesh scales uniformly, so scaling would also change the length). */
const band = (id: string, r: number, order: number, color: string, snapColor: string): Emitter[] => [
  {
    id: `${id}_snap`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.07, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, snapColor, 1]]),
    render: { mode: 'mesh', mesh: tube(r * 1.5), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    id: `${id}_settle`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.08, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.06, count: 1 }],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: tube(r * 1.2), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Hold: two tubes alternate on twos (12 fps), one slightly fatter: the ray throbs.
    id, phase: 'hold', ...along, loop: true, maxParticles: 4,
    lifetime: 1 / 12 + 0.01, speed: 0, size: 1, rate: 12, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: tube(r), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    id: `${id}_throb`, phase: 'hold', ...along, loop: true, maxParticles: 4,
    lifetime: 1 / 12, speed: 0, size: 1, rate: 6, bursts: [],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: tube(r * 1.12), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Dissipation: the band narrows to half and is gone; the outer band first.
    id: `${id}_off`, phase: 'dissipation', ...along, loop: false, maxParticles: 2,
    lifetime: 0.18 - order * 0.04, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.02 + order * 0.06, count: 1 }],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: tube(r * 0.55), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
];

const fx = (o: Pick<Emitter, 'id' | 'phase' | 'anchor' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', ...o,
});

const build = ({ p, outer, mid, core, hot, ink }: Look): Emitter[] => [
  // Anticipation: a banded orb swells on the hand; motes rush in.
  fx({
    id: 'charge_back', phase: 'anticipation', anchor: 'source', lifetime: T_REL, size: 0.75,
    colorOverLifetime: bandsAt([[0, outer, 1]]),
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.88, 1.15], [1, 0.7]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  fx({
    id: 'charge', phase: 'anticipation', anchor: 'source', lifetime: T_REL, size: 0.48,
    colorOverLifetime: bandsAt([[0, mid, 1], [0.6, core, 1]]),
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.88, 1.15], [1, 0.7]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  fx({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: 0.3, size: [0.06, 0.09], speed: -2.6, maxParticles: 20,
    bursts: [{ time: 0, count: 10 }, { time: 0.08, count: 8 }], shape: { type: 'sphere', radius: 0.75 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // The ray, three flat bands from the outside in (orders 0..2).
  ...band('sleeve', 0.24, 0, outer, outer),
  ...band('ray', 0.16, 1, mid, mid),
  ...band('core', 0.075, 2, core, hot),
  // Rings riding along the ray from the caster to the target.
  fx({
    id: 'rings', phase: 'hold', anchor: 'source', aim: true, lifetime: 0.4, size: 0.72, rate: 6, loop: true, maxParticles: 6,
    bursts: [{ time: 0, count: 1 }], velocity: [5, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.7, mid, 1]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Sparkles drifting off the ray.
  fx({
    id: 'sparkles', phase: 'hold', anchor: 'source', aim: true, lifetime: [0.35, 0.5], size: [0.1, 0.14], rate: 26, loop: true,
    maxParticles: 20, bursts: [], shape: { type: 'sphere', radius: 0.2 }, speed: [0.3, 0.7], velocity: [4, 0.6, 0], rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, hot, 1], [0.35, p[3], 1], [0.7, mid, 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Source flare: pops on release, then a banded disc holds on the hand.
  fx({
    id: 'muzzle_pop', phase: 'release', anchor: 'source', lifetime: 0.14, size: 0.95,
    colorOverLifetime: bandsAt([[0, hot, 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  fx({
    id: 'muzzle', phase: 'hold', anchor: 'source', lifetime: 1 / 12 + 0.01, size: [0.6, 0.68], rate: 12, loop: true,
    colorOverLifetime: bandsAt([[0, mid, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  fx({
    id: 'muzzle_core', phase: 'hold', anchor: 'source', lifetime: 1 / 12 + 0.01, size: [0.3, 0.36], rate: 12, loop: true,
    colorOverLifetime: bandsAt([[0, core, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  }),
  // The hit point repeats its hit: a white flash on release, then a star flare, ring pulses and sparks thrown back.
  fx({
    // Dark backing star under the white pop, so the hit reads on a light background too.
    id: 'hit_pop_back', phase: 'release', anchor: 'target', lifetime: 0.16, size: 1.3, rotation: [15, 15],
    colorOverLifetime: bandsAt([[0, ink, 1], [0.6, outer, 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  fx({
    id: 'hit_pop', phase: 'release', anchor: 'target', lifetime: 0.16, size: 1.1, rotation: [15, 15],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, hot, 1], [0.75, p[3], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  fx({
    id: 'hit_back', phase: 'hold', anchor: 'target', lifetime: 1 / 12 + 0.01, size: [0.86, 1.02], rate: 12, loop: true, rotation: [0, 60],
    colorOverLifetime: bandsAt([[0, ink, 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  fx({
    id: 'hit', phase: 'hold', anchor: 'target', lifetime: 1 / 12 + 0.01, size: [0.7, 0.84], rate: 12, loop: true, rotation: [0, 60],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  fx({
    id: 'hit_core', phase: 'hold', anchor: 'target', lifetime: 1 / 12 + 0.01, size: [0.32, 0.38], rate: 12, loop: true,
    colorOverLifetime: bandsAt([[0, hot, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  }),
  fx({
    id: 'hit_ring', phase: 'hold', anchor: 'target', lifetime: 0.28, size: 1.4, rate: 5, loop: true, maxParticles: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, mid, 1], [0.75, outer, 0.7]]),
    sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  fx({
    id: 'sparks', phase: 'hold', anchor: 'target', lifetime: [0.2, 0.3], size: [0.07, 0.1], speed: [2.5, 4], rate: 40, loop: true,
    maxParticles: 16, shape: { type: 'sphere', radius: 0.08 }, space: 'world', gravity: 6,
    colorOverLifetime: bandsAt([[0, hot, 1], [0.4, p[3], 1], [0.75, mid, 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Off: the end flares pop out as rings and shrink.
  fx({
    id: 'hit_off', phase: 'dissipation', anchor: 'target', lifetime: 0.22, size: 1,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, mid, 1], [0.7, outer, 0.7]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  }),
  fx({
    id: 'muzzle_off', phase: 'dissipation', anchor: 'source', lifetime: 0.18, size: 0.62,
    colorOverLifetime: bandsAt([[0, mid, 1], [0.5, outer, 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.05]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
];

const LOOKS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'beam/ray',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_OFF + 0.35,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_REL },
    { name: 'release', start: T_REL, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_OFF },
    { name: 'dissipation', start: T_OFF, end: T_OFF + 0.35 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.fire!),
  lights: [
    { id: 'ray_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2.2], [1, 2.2]], range: 1.8 },
  ],
});
