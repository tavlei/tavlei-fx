// environment_loop/lantern, toon (fire, idle): a small iron lantern with a flickering flame and moths of light. The
// lantern is flat-shaded meshes (a base, two posts, a warm glass, a roof with a chimney cap and a hook ring) in iron
// greys with a warm glass, so it reads on dark and light backgrounds. Inside, a slim teardrop flame in three flat bands
// (orange with a red tip, yellow, a cream heart, the brightest value) sways and jumps; a faint warm halo; little "moths"
// of light (cream stars) flutter round the glass, popping in and shrinking away; now and then an ember rises off the
// chimney; the light flickers.
// Seamless loop: one loop phase of P s; the lantern parts live one period and are reborn identical; the flame streams
// are short lives at a constant rate with a seed burst; moths and embers are constant rates and every curve repeats
// each period. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Fire ramp of taxonomy/element.yaml, dark to light, muted a little for the idle tier. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.15)) as unknown as Palette;
/** Iron: dark band, mid band. Glass: warm amber. */
const IRON = ['#2c2420', '#5a4a40'] as const;
const GLASS = mute('#e8a050', 0.25);

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);

const P = 2.4; // loop period
const CL = 0.05; // carrier life
const PART_LIFE = P + 0.06; // lantern parts: one per period, overlapping the next a hair (no gap at the seam)
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const tube = (rb: number, rt: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: rb, radiusTop: rt, height: h, segments: 24 });

const loop = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 3, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
/** An unseen carrier that flies to `offset` (from the flame base, the source point) and leaves `subs` there. */
const carrier = (id: string, offset: Vec3, subs: string[]): Emitter => loop({
  id, lifetime: CL, size: 0.01, maxParticles: 2, velocity: carry(offset, CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** A lantern part: a flat mesh that stays one period. */
const part = (id: string, mesh: ReturnType<typeof tube>, color: string, a = 1, order = 0): Emitter => sub({
  id, lifetime: PART_LIFE, size: 1, textureSheet: FLAT, colorOverLifetime: bandsAt([[0, color, a]]),
  render: { mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'back', order },
});

// Lantern layout (m, from the flame base): base -0.3..-0.18, glass and posts -0.18..0.62, roof 0.62..0.86, cap, hook.
const BASE_Y = -0.3;
const GLASS_Y = -0.18;
const GLASS_H = 0.8;
const ROOF_Y = GLASS_Y + GLASS_H;
const POST_X = 0.3;

/** A flame stream: stretched discs rising from the wick that swell, then taper to a point. */
const flame = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'size' | 'lifetime' | 'rate' | 'colorOverLifetime'>): Emitter[] => {
  const e: Emitter = loop({
    maxParticles: 48, shape: { type: 'point' }, velocity: [0, 0.6, 0], gravity: -1.8,
    noise: { strength: 0.07, frequency: 0.9, scrollSpeed: 1.2, octaves: 1 },
    sizeOverLifetime: [[0, 0.7], [0.12, 1], [1, 0.2]], bursts: [],
    render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    ...o,
  });
  return [e];
};

/** First period only: a carrier leaves seed discs already risen a little and at full size, so the first frame shows the
 * steady flame (FXIR has no prewarm). Later periods need no seed: the streams run without a stop. */
const seedOf = (e: Emitter, count: number, rise: number): Emitter => sub({
  ...e, id: `${e.id}_seed`, sub: true, loop: false, rate: 0, maxParticles: count + 2, phase: undefined,
  lifetime: [0.12, Array.isArray(e.lifetime) ? e.lifetime[1]! : e.lifetime], bursts: [{ time: 0, count }],
  shape: { type: 'sphere', radius: rise }, sizeOverLifetime: [[0, 1], [1, 0.2]],
});

/** Moths: [orbit phase] -> tiny light that pops in, flutters and shrinks away. */
const moth = (id: string, seed = false): Emitter => loop({
  id, lifetime: seed ? [0.3, 1.3] : [1.1, 1.3], size: [0.11, 0.13], rate: seed ? 0 : 3.2, maxParticles: 8, loop: !seed,
  bursts: seed ? [{ time: 0, count: 4 }] : [], speed: [0.1, 0.3], rotation: [0, 90],
  shape: { type: 'sphere', radius: 0.55 }, velocity: [0, 0.12, 0],
  noise: { strength: 0.9, frequency: 2.2, scrollSpeed: 1.4, octaves: 1 },
  colorOverLifetime: bandsAt([[0, F[3], 1], [0.55, F[2], 1]]),
  sizeOverLifetime: seed ? [[0, 1], [0.7, 0.9], [1, 0]] : [[0, 0], [0.08, 1.25], [0.18, 1], [0.7, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
});

const emittersFlame = {
  flame: flame({ id: 'flame', lifetime: [0.42, 0.46], size: [0.2, 0.21], rate: 70, colorOverLifetime: bandsAt([[0, F[2], 1], [0.8, F[1], 1]]) })[0]!,
  inner: flame({ id: 'inner', lifetime: [0.3, 0.33], size: [0.13, 0.14], rate: 60, velocity: [0, 0.5, 0], colorOverLifetime: bandsAt([[0, F[3], 1]]) })[0]!,
  heart: flame({ id: 'heart', lifetime: [0.16, 0.18], size: [0.08, 0.09], rate: 50, velocity: [0, 0.35, 0], noise: undefined, colorOverLifetime: bandsAt([[0, F[4], 1]]) })[0]!,
};

const emitters: Emitter[] = [
  // Warm halo round the glass: the only soft layer, low alpha.
  loop({
    id: 'halo', lifetime: PART_LIFE, size: 1.9, colorOverLifetime: bandsAt([[0, F[2], 0.03]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // The lantern, placed by carriers: base, glass and posts, roof, cap, hook.
  carrier('at_base', [0, BASE_Y, 0], ['base']),
  carrier('at_glass', [0, GLASS_Y, 0], ['glass']),
  carrier('at_post_l', [-POST_X, GLASS_Y, 0], ['post_l']),
  carrier('at_post_r', [POST_X, GLASS_Y, 0], ['post_r']),
  carrier('at_roof', [0, ROOF_Y, 0], ['roof']),
  carrier('at_cap', [0, ROOF_Y + 0.22, 0], ['cap']),
  carrier('at_hook', [0, ROOF_Y + 0.4, 0], ['hook']),
  part('base', tube(0.38, 0.34, 0.12), IRON[1]),
  part('glass', tube(0.28, 0.28, GLASS_H), GLASS, 0.55, -1),
  part('post_l', tube(0.04, 0.04, GLASS_H), IRON[0]),
  part('post_r', tube(0.04, 0.04, GLASS_H), IRON[0]),
  part('roof', tube(0.42, 0.12, 0.22), IRON[1]),
  part('cap', tube(0.12, 0.12, 0.08), IRON[0]),
  sub({
    id: 'hook', lifetime: PART_LIFE, size: 0.24, colorOverLifetime: bandsAt([[0, IRON[0], 1]]),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Wick: a small dark knob under the flame.
  loop({
    id: 'wick', lifetime: PART_LIFE, size: 0.07, colorOverLifetime: bandsAt([[0, IRON[0], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The flame, from the outer band in: orange with a red tip, yellow, a cream heart.
  // First-period seeds, drawn under the streams in band order.
  ...(() => {
    const [fl, inn, ht] = [emittersFlame.flame, emittersFlame.inner, emittersFlame.heart];
    return [seedOf(fl, 14, 0.1), seedOf(inn, 9, 0.07), seedOf(ht, 4, 0.03)];
  })(),
  emittersFlame.flame, emittersFlame.inner, emittersFlame.heart,
  { ...carrier('at_seed', [0, 0.12, 0], ['flame_seed', 'inner_seed', 'heart_seed']), loop: false },
  // Flick: a tongue jumps off the tip a few times a second.
  loop({
    id: 'flick', lifetime: [0.2, 0.24], size: [0.1, 0.12], rate: 3.75, bursts: [], maxParticles: 4,
    shape: { type: 'sphere', radius: 0.02 }, velocity: [0, 1.0, 0], gravity: -1,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.35, F[2], 1], [0.75, F[1], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Moths of light fluttering round the glass (a seed set so the first frame has them too).
  moth('moths'),
  moth('moths_seed', true),
  // Embers: now and then one rises from the flame up through the chimney and shrinks away.
  loop({
    id: 'embers', lifetime: [0.7, 0.9], size: [0.06, 0.08], rate: 2.5, bursts: [], maxParticles: 4,
    shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 0.9, 0], speed: [0.1, 0.3], rotation: [0, 45],
    noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.8, octaves: 1 },
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.5, F[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.1, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

/** Light flicker over the loop (0..1): uneven beats, same value at both ends (no seam). */
const flicker: [number, number][] = [
  [0, 1], [0.08, 0.9], [0.17, 1.06], [0.29, 0.94], [0.4, 1.04], [0.52, 0.88], [0.63, 1.02], [0.75, 0.93], [0.87, 1.05], [1, 1],
];

export default defineEffect({
  id: 'environment_loop/lantern',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 5,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters,
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 2.2 }],
});
