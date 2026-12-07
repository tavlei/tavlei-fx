// aoe/firestorm, toon (fire, game_changer): fireballs rain into a circle and the edge goes up in a ring of flame, seen
// from above (rigView elevated). Anticipation: the edge ring snaps in at the true radius (dark outline under an orange
// band) and the first meteors streak in from the sky, a big one leading. Impact: the big meteor lands in the centre: a
// wide star flash over a dark backing star, a lobed fireball in three flat bands that pops past full size, a flat shock
// ring racing out to the edge, and the edge ignites: columns of lobed flame puffs all round the circle. Hold: smaller
// meteors keep landing all over the area, each with a small flash, a lobed fire pop and a splat; embers rise from the
// whole circle; a spiky scorch spreads under everything. Linger and dissipation: the flame ring burns down, the meteors
// stop, warm grey smoke puffs rise and outlive the fire, the scorch fades last.
// Alpha-blended flat bands with dark outer bands, so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Positions: meteors and ground points are reached by unseen carriers (spec/src/bands.ts `carry`) that fire shared sub
// emitters on their death; a meteor falls along one shared velocity, so its sky point is its ground point minus the fall.
import { carried, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light; warm grey smoke pair (light, dark). */
const p: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const SMOKE = ['#9c8a90', '#75646b'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const R = 1.35; // area radius (m); ring_hard's outer radius is 0.45 x size
const RING = R / 0.45;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.42 },
  { name: 'impact', start: 0.42, end: 0.75 },
  { name: 'hold', start: 0.75, end: 1.35 },
  { name: 'linger', start: 1.35, end: 1.8 },
  { name: 'dissipation', start: 1.8, end: 2.6 },
];
/** Phase and phase-relative time for a carrier born at absolute time `t` that lives `life`: an emitter's particles
 * fire their death sub emitters only while its phase runs, so a carrier that would outlive its phase moves to the
 * start of the next one (a shift of at most `life`). */
const when = (t: number, life = 0): { phase: PhaseName; time: number } => {
  const i = PHASES.findIndex((x) => t >= x.start && t < x.end);
  const ph = t + life > PHASES[i]!.end && PHASES[i + 1] ? PHASES[i + 1]! : PHASES[i]!;
  return { phase: ph.name, time: Math.max(0, t - ph.start) };
};

const CL = 0.05; // carrier life
const FALL: Vec3 = [1.4, -5.6, 0.4]; // shared meteor velocity: in from the upper left, slightly towards the camera
const T_FALL = 0.34;
const DROP = carried(FALL, T_FALL); // where a meteor lands relative to where it appears
const T_BIG = 0.05; // big meteor appears
const T_LAND = T_BIG + CL + T_FALL; // ~0.46: the peak

/** Small meteor landings: [appear time, ground point] on a golden-angle spiral inside the circle. */
const SMALL = Array.from({ length: 13 }, (_, i): [number, Vec3] => {
  const a = i * 2.39996 + 0.6;
  const r = R * 0.82 * Math.sqrt((i + 0.6) / 13);
  return [0.14 + i * 0.085 + (i % 3) * 0.02, [Math.cos(a) * r, 0, Math.sin(a) * r]];
});

const once = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const } as const;
const sub = (o: Omit<Emitter, 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'bursts' | 'shape' | 'space' | 'speed'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o,
});
const hz = (texture: 'ring_hard' | 'puff' | 'star' | 'disc', order = -1): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });
const bb = (texture: 'disc' | 'puff' | 'flash' | 'star', order = 0): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A thin flat ring lying on the ground (ring mesh in XZ), under everything. */
const flatRing = (inner: number, outer: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
});
/** The edge ring snaps in past its radius, settles, and kicks again when the shock reaches it. */
const POP_IN: [number, number][] = [[0, 0.6], [0.06, 1.06], [0.1, 1], [0.26, 1], [0.29, 1.05], [0.33, 1], [1, 1]];

/** An unseen carrier that leaves the centre at absolute time `t`, reaches `to` and fires `subs` there. */
const carrier = (id: string, t: number, to: Vec3, subs: string[], life = CL): Emitter => ({
  id, phase: when(t, life).phase, anchor: 'target', ...once, maxParticles: 1, lifetime: life, size: 0.01,
  bursts: [{ time: when(t, life).time, count: 1 }], velocity: carry(to, life), colorOverLifetime: [],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: bb('disc'),
});
const meteorFrom = (g: Vec3): Vec3 => [g[0] - DROP[0], g[1] - DROP[1], g[2] - DROP[2]];

const METEOR = ['meteor_tail', 'meteor_back', 'meteor', 'meteor_core'];
const POP = ['splat', 'pop_back', 'pop', 'pop_core', 'pop_flash'];
const BIG_METEOR = ['big_tail', 'big_back', 'big', 'big_core'];
const BIG_LAND = ['scorch', 'shock_back', 'shock', 'fire_back', 'fire', 'fire_core', 'flash_back', 'flash', 'debris'];
const EDGE = ['edge_back', 'edge_flame', 'edge_core'];
const EDGE_N = 18;

const G: Record<string, Gradient> = {
  carrier: hidden,
  ring_back: bandsAt([[0, p[1], 1], [0.75, p[1], 0.75], [0.88, p[1], 0.4]]),
  ring: bandsAt([[0, p[2], 1], [0.25, p[3], 1], [0.6, p[2], 1], [0.82, p[1], 0.6]]),
  meteor_tail: bandsAt([[0, p[2], 1]]),
  meteor_back: bandsAt([[0, p[1], 1]]),
  meteor: bandsAt([[0, p[3], 1]]),
  meteor_core: bandsAt([[0, p[4], 1]]),
  big_tail: bandsAt([[0, p[2], 1]]),
  big_back: bandsAt([[0, p[1], 1]]),
  big: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  big_core: bandsAt([[0, p[4], 1]]),
  splat: bandsAt([[0, p[2], 0.8], [0.15, p[1], 0.7], [0.6, p[1], 0.45], [0.85, p[1], 0.2]]),
  pop_back: bandsAt([[0, p[1], 1], [0.7, p[1], 0.7]]),
  pop: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  pop_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  pop_flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  scorch: bandsAt([[0, p[2], 0.7], [0.12, p[1], 0.6], [0.55, p[1], 0.4], [0.8, p[1], 0.18]]),
  shock_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.6], [0.85, p[1], 0.3]]),
  shock: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.8], [0.85, p[2], 0.4]]),
  fire_back: bandsAt([[0, p[2], 1], [0.55, p[1], 0.9], [0.8, p[1], 0.6]]),
  fire: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[0], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 0.9]]),
  debris: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1], [0.85, p[1], 1]]),
  edge_back: bandsAt([[0, p[2], 1], [0.3, p[1], 1], [0.8, p[1], 0.7]]),
  edge_flame: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  edge_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  smoke: bandsAt([[0, SMOKE[0], 0.7], [0.5, SMOKE[1], 0.5], [0.82, SMOKE[1], 0.25]]),
};

/** Flame column at a ring point: lobed puffs born on a beat, each rising, swelling and burning out; three concentric
 * widths share birth time and velocity so they stay nested. */
const BEATS = Array.from({ length: 9 }, (_, i) => ({ time: i * 0.11, count: 1 }));
const column = (id: string, size: number, life: number, order: number): Emitter => sub({
  id, maxParticles: EDGE_N * 6, lifetime: life, size, bursts: BEATS, velocity: [0, 1.4, 0], rotation: [0, 360],
  sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.55, 0.9], [1, 0]],
  render: bb('puff', order),
});

const emitters: Emitter[] = [
  // Ground (order -1): the edge ring at the true radius, the scorch and splats.
  {
    id: 'ring_back', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.14, R + 0.05),
    lifetime: 1.75, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  {
    id: 'ring', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.09, R),
    lifetime: 1.7, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  sub({
    id: 'scorch', maxParticles: 1, lifetime: 2.1, size: R * 1.9, rotation: 20,
    sizeOverLifetime: [[0, 0.2], [0.08, 0.9], [0.2, 1], [1, 1]], render: hz('puff'),
  }),
  sub({
    id: 'splat', maxParticles: 16, lifetime: [1.3, 1.5], size: [0.55, 0.65], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.25, 1], [1, 0.9]], render: hz('puff'),
  }),
  sub({
    id: 'shock_back', maxParticles: 1, lifetime: 0.32, size: RING * 1.04,
    sizeOverLifetime: [[0, 0.1], [0.45, 0.95], [1, 1.02]], render: hz('ring_hard'),
  }),
  sub({
    id: 'shock', maxParticles: 1, lifetime: 0.32, size: RING * 0.98,
    sizeOverLifetime: [[0, 0.1], [0.45, 0.95], [1, 1.02]], render: hz('ring_hard'),
  }),
  // Smoke behind the fire: warm grey lobed puffs from the whole circle, late, rising slowly; outlives everything.
  {
    id: 'smoke', phase: 'linger', anchor: 'target', ...once, maxParticles: 24, rotation: [0, 360],
    lifetime: [1.0, 1.2], speed: [0.1, 0.3], size: [0.6, 0.8], rate: 22, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: R * 0.75 }, velocity: [0, 0.75, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.1], [1, 0.4]],
    render: bb('puff'),
  },
  // The edge flame ring: carriers race out with the shock and light columns of flame all round.
  column('edge_back', 0.52, 0.55, 0),
  column('edge_flame', 0.38, 0.5, 0),
  column('edge_core', 0.17, 0.32, 0),
  ...Array.from({ length: EDGE_N }, (_, i) => {
    const a = (i / EDGE_N) * Math.PI * 2;
    return carrier(`edge_carrier_${i}`, T_LAND, [Math.cos(a) * R, 0.05, Math.sin(a) * R], EDGE, 0.12);
  }),
  // Meteor pops (small landings): a lobed fire pop in three bands and a quick flash.
  sub({ id: 'pop_back', maxParticles: 40, lifetime: [0.42, 0.5], size: 0.85, bursts: [{ time: 0, count: 2 }], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.95], [1, 0]], velocity: [0, 0.7, 0], render: bb('puff') }),
  sub({ id: 'pop', maxParticles: 40, lifetime: [0.32, 0.38], size: 0.62, bursts: [{ time: 0, count: 2 }], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.9], [1, 0]], velocity: [0, 0.7, 0], render: bb('puff') }),
  sub({ id: 'pop_core', maxParticles: 20, lifetime: 0.2, size: 0.34, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [1, 0]], velocity: [0, 0.7, 0], render: bb('puff') }),
  sub({ id: 'pop_flash', maxParticles: 20, lifetime: 0.1, size: 0.75, rotation: [0, 60], sizeOverLifetime: [[0, 0.6], [0.4, 1.1], [1, 0.4]], render: bb('flash', 1) }),
  // The big landing: lobed fireball, three bands, popping past full size.
  sub({
    id: 'fire_back', maxParticles: 12, lifetime: [0.7, 0.85], speed: [0.5, 0.9], size: [1.2, 1.4], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.8, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.45, 1], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'fire', maxParticles: 8, lifetime: [0.45, 0.55], speed: [0.5, 0.8], size: [0.95, 1.1], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.8, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.45, 0.95], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'fire_core', maxParticles: 5, lifetime: [0.26, 0.32], speed: [0.2, 0.4], size: [0.75, 0.85], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [1, 0]], render: bb('puff'),
  }),
  // Rising embers over the whole circle.
  {
    id: 'embers', phase: 'hold', anchor: 'target', ...once, maxParticles: 50,
    lifetime: [0.5, 0.8], speed: [0.2, 0.5], size: [0.05, 0.075], rate: 45, bursts: [],
    shape: { type: 'sphere', radius: R * 0.9 }, velocity: [0.1, 1.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Meteors (order 1): a hard tapered streak behind three nested discs, falling along the shared velocity.
  sub({ id: 'meteor_tail', maxParticles: 16, lifetime: T_FALL, size: 0.3, velocity: FALL, render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } }),
  sub({ id: 'meteor_back', maxParticles: 16, lifetime: T_FALL, size: 0.36, velocity: FALL, render: bb('disc', 1) }),
  sub({ id: 'meteor', maxParticles: 16, lifetime: T_FALL, size: 0.27, velocity: FALL, render: bb('disc', 1) }),
  sub({ id: 'meteor_core', maxParticles: 16, lifetime: T_FALL, size: 0.13, velocity: FALL, render: bb('disc', 1) }),
  sub({ id: 'big_tail', maxParticles: 1, lifetime: T_FALL, size: 0.6, velocity: FALL, render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } }),
  sub({ id: 'big_back', maxParticles: 1, lifetime: T_FALL, size: 0.68, velocity: FALL, sizeOverLifetime: [[0, 0.6], [1, 1.1]], render: bb('disc', 1) }),
  sub({ id: 'big', maxParticles: 1, lifetime: T_FALL, size: 0.53, velocity: FALL, sizeOverLifetime: [[0, 0.6], [1, 1.1]], render: bb('disc', 1) }),
  sub({ id: 'big_core', maxParticles: 1, lifetime: T_FALL, size: 0.28, velocity: FALL, sizeOverLifetime: [[0, 0.6], [1, 1.1]], render: bb('disc', 1) }),
  // Debris and the flash on top.
  sub({
    id: 'debris', maxParticles: 24, lifetime: [0.55, 0.8], speed: [2.2, 3.2], size: [0.09, 0.12], bursts: [{ time: 0, count: 20 }],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 2.2, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({ id: 'flash_back', maxParticles: 1, lifetime: 0.2, size: 3.3, rotation: 8, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]], render: bb('flash', 2) }),
  sub({ id: 'flash', maxParticles: 1, lifetime: 0.2, size: 2.8, rotation: 8, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.4]], render: bb('flash', 2) }),
  // Carriers: the big meteor and its landing, then the small meteors and their landings.
  carrier('big_sky', T_BIG, meteorFrom([0, 0, 0]), BIG_METEOR),
  carrier('big_ground', T_BIG + T_FALL, [0, 0.02, 0], BIG_LAND),
  ...SMALL.flatMap(([t, g], i) => [
    carrier(`sky_${i}`, t, meteorFrom(g), METEOR),
    carrier(`ground_${i}`, t + T_FALL, [g[0], 0.02, g[2]], POP),
  ]),
];

const baseId = (id: string) => (/_carrier_\d+$|^(sky|ground)_\d+$|^big_(sky|ground)$/.test(id) ? 'carrier' : id);

export default defineEffect({
  id: 'aoe/firestorm',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.6,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 20, seconds: 0.25 }] },
  lights: [{ id: 'storm_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 3], [1, 1.5]], range: 4 }],
});
