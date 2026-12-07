// environment_loop/lava_flow, toon (fire; idle): a slow lava stream lying on the ground, crossing from near one frame
// edge to near the other, seen from the elevated rig view. The channel is a chain of staggered crescent pieces: near
// pieces bulge toward the camera, far pieces away, each set a different distance off the centre line, so the stream
// swells and pinches unevenly and its two banks never mirror each other. Layers, bottom to top: a cooled dark-red bank;
// an orange stream whose yellow and cream veins scroll steadily downstream (a noise material); crust plates of
// different sizes, turns and crack patterns that ride the current from the source end and sink before the far end.
// Above the surface: heat-shimmer crescents wavering up, short flame licks, bubbles that swell and pop with a ring, and
// sparks hopping off; a warm light breathes slowly over the stream (the glow lies on the strip itself).
// Seamless loop: one loop phase of P s; the channel pieces are reborn identical each quarter period with no colour
// change, the vein noise scrolls whole tiles per period, plates are emitted at a fixed rate and prewarmed (hidden
// carriers lay plates of every age along the stream at time 0), and every other particle above the surface lives well
// under P / 12 s, so frame 1 already shows the steady state. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Fire ramp of taxonomy/element.yaml, dark to light, muted a little for the idle tier. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.2));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s); 12 review frames, one every P / 12 s. */
const P = 16;
/** Channel pieces are re-laid every quarter period (same colour throughout, so the hand-over does not show). */
const BEAT = P / 4;
const CRUST = ['#5c4545', '#705654'] as const;
const BANK = mute('#6a2a20', 0.15);
const PLACE_LIFE = 0.05;
/** The effect plays at y = 1 m above the ground; everything here is laid on the ground, just above it. */
const GROUND = -0.98;

/** The stream runs along x through the placement point, built from crescents: each is nearly straight on one edge (a
 * big radius RC, laid near the centre line) and bulges `w` m out on the other, tapering at both tips. Each piece is
 * laid by a hidden carrier; pieces of one shape are one emitter (one draw). */
const RC = 8;
const ARC = 11.5;
const W_NEAR = 0.44;
const W_FAR = 0.33;
const OVERLAP = 0.03;
/** Piece centres along x and how far each is pushed in across the centre line (m): uneven spacing and push-ins, so
 * every swell has its own width and length. */
const NEAR: [x: number, inset: number][] = [[-1.25, 0.03], [-0.2, 0.17], [0.55, 0.0], [1.15, 0.12]];
const FAR: [x: number, inset: number][] = [[-0.85, 0.12], [0.2, 0.0], [1.3, 0.09]];
/** A point on the stream at `x`, `dz` m off the centre line (world offset from the placement point). */
const along = (x: number, dz: number, up = 0.02): [number, number, number] => [x, GROUND + up, dz];
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Plain white, full alpha: the colour comes from the material. */
const SOLID = { file: 'textures/toon/solid.png' } as const;
type Side = 'n' | 'f';
const piece = (id: string, side: Side, r: number, width: number, arc: number, color: Gradient, order: number, material?: string): Emitter => ({
  id: `${id}_${side}`, sub: true, anchor: 'source', loop: false, maxParticles: 8, lifetime: BEAT, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', rotation3d: [0, side === 'n' ? 90 : 270, 0],
  ...(material ? {} : { textureSheet: FLAT }), colorOverLifetime: color,
  render: {
    mode: 'mesh', mesh: { procedural: 'crescent', radius: r, width, arc, segments: 40 },
    texture: material ? SOLID : 'disc', blend: 'alpha', intensity: 1, cull: 'none', order,
    ...(material ? { material: side === 'n' ? material : `${material}_f` } : {}),
  },
});
const shapes = (side: Side, w: number): Emitter[] => [
  piece('bank', side, RC + 0.05, w + 0.1, ARC + 1.4, bandsAt([[0, BANK, 1]]), -5),
  piece('stream', side, RC, w, ARC, bandsAt([[0, '#ffffff', 1]]), -4, 'veins'),
];
const pieces: Record<Side, Emitter[]> = { n: shapes('n', W_NEAR), f: shapes('f', W_FAR) };
const place = (side: Side, x: number, inset: number, k: number): Emitter => ({
  // Hidden carrier: once per beat it flies to the piece's circle centre and lays the piece there (each lives one beat,
  // so they hand over with no gap).
  id: `place_${side}${k}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: PLACE_LIFE, speed: 0,
  size: 0.01, rate: 0, bursts: [0, 1, 2, 3].map((b) => ({ time: b * BEAT, count: 1 })), shape: { type: 'point' },
  space: 'world',
  velocity: carry([x, GROUND + 0.01, (side === 'n' ? 1 : -1) * (RC - OVERLAP / 2 - inset)], PLACE_LIFE),
  colorOverLifetime: bandsAt([[0, '#000000', 0]]),
  subEmitters: pieces[side].map((p) => ({ trigger: 'death' as const, emitter: p.id })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const placers: Emitter[] = [...NEAR.map(([x, i], k) => place('n', x, i, k)), ...FAR.map(([x, i], k) => place('f', x, i, k))];

/** A hidden carrier that hops to `at` and fires `sub` there `delay` s after each burst (or steadily at `rate`). */
const hop = (id: string, sub: string, at: [number, number, number], o: { times?: number[]; rate?: number; delay?: number; once?: boolean }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: !o.once, maxParticles: 6, lifetime: PLACE_LIFE + (o.delay ?? 0), speed: 0,
  size: 0.01, rate: o.rate ?? 0, bursts: (o.times ?? []).map((time) => ({ time, count: 1 })), shape: { type: 'point' },
  space: 'world', velocity: carry(at, PLACE_LIFE + (o.delay ?? 0)),
  colorOverLifetime: bandsAt([[0, '#000000', 0]]), subEmitters: [{ trigger: 'death', emitter: sub }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// ---- crust plates: ride the current downstream ----
const PLATE_V = 0.12;
const PLATE_X0 = -1.55;
const PLATE_X1 = 1.5;
const PLATE_LIFE = (PLATE_X1 - PLATE_X0) / PLATE_V;
/** Plates per second (a whole number per period, so the emission repeats every period). */
const PLATE_RATE = 5 / P;
/** Plate size over life: rises out of the stream at the source end, holds, sinks before the far end. */
const PLATE_SIZE: Curve = [[0, 0.3], [0.06, 1], [0.9, 1], [1, 0]];
const plateBase = (id: string, life: number, sizeCurve: Curve, count: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: count + 14, lifetime: life, speed: 0,
  size: [0.3, 0.5], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count }],
  shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [PLATE_V, 0, 0],
  colorOverLifetime: bandsAt([[0, '#ffffff', 1]]), sizeOverLifetime: sizeCurve,
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, material: 'crust', order: -2 },
});
const curveAt = (c: Curve, f: number): number => {
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The part of the size curve after `f`, remapped to 0..1 (sizes stay absolute: the base size range is unchanged). */
const sizeTail = (f: number): Curve =>
  [[0, curveAt(PLATE_SIZE, f)] as [number, number], ...PLATE_SIZE.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
/** Steady plates, plus prewarm: at time 0, one hidden carrier per plate already on the stream lays it at its age. */
const plates: Emitter[] = [
  hop('plates', 'plate', along(PLATE_X0, 0, 0.03), { rate: PLATE_RATE }),
  plateBase('plate', PLATE_LIFE, PLATE_SIZE, 1),
  ...Array.from({ length: Math.floor(PLATE_LIFE * PLATE_RATE) }, (_, k): Emitter[] => {
    const a = (k + 0.5) / PLATE_RATE;
    return [
      hop(`plate_pre${k}`, `plate_pre${k}_p`, along(PLATE_X0 + PLATE_V * a, 0, 0.03), { times: [0], once: true }),
      plateBase(`plate_pre${k}_p`, PLATE_LIFE - a, sizeTail(a / PLATE_LIFE), 1),
    ];
  }).flat(),
];

// Bubbles: one swells and pops, and on the pop a thin ring flicks out (fired by a twin carrier that arrives then).
const BUBBLE_LIFE = 0.6;
const POP = 0.82;
const bubble: Emitter = {
  id: 'bubble', sub: true, anchor: 'source', loop: false, maxParticles: 8, lifetime: BUBBLE_LIFE, speed: 0,
  size: [0.13, 0.17], rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  colorOverLifetime: bandsAt([[0, F[3]!, 1], [0.76, F[4]!, 1]]),
  sizeOverLifetime: [[0, 0.2], [0.7, 1], [0.78, 1.3], [POP, 1.3], [0.9, 0.25], [1, 0]],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
};
const popRing: Emitter = {
  id: 'pop_ring', sub: true, anchor: 'source', loop: false, maxParticles: 8, lifetime: 0.3, speed: 0, size: 0.26,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.35, F[3]!, 0.85], [0.7, F[2]!, 0.5]]),
  sizeOverLifetime: [[0, 0.6], [0.35, 1.2], [1, 1.7]],
  render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
};
/** Bubble spots and their uneven times within the period. */
const BUBBLES: [x: number, dz: number, times: number[]][] = [
  [-1.2, 0.14, [0.3, 2.9, 5.1, 8.4, 10.2, 13.5]],
  [-0.3, -0.12, [1.2, 3.6, 6.3, 7.5, 9.9, 12.1, 14.6]],
  [0.75, 0.16, [0.8, 4.4, 6.9, 11.3, 15.2]],
];
const POP_DELAY = BUBBLE_LIFE * POP - PLACE_LIFE;

// Licks: at the hottest spots short tongues of flame flick up in quick bursts.
const lick: Emitter = {
  id: 'lick', sub: true, anchor: 'source', loop: false, maxParticles: 16, lifetime: [0.24, 0.32], speed: 0,
  size: [0.09, 0.11], rate: 0, bursts: [{ time: 0, count: 2 }, { time: 0.06, count: 2 }, { time: 0.12, count: 2 }, { time: 0.2, count: 1 }],
  shape: { type: 'circle', radius: 0.08 }, space: 'world', velocity: [0, 0.75, 0], gravity: -1.5,
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.25, F[3]!, 1], [0.6, F[2]!, 1], [0.85, F[1]!, 1]]),
  sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.4, 1], [1, 0.15]],
  render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
};
const LICKS: [x: number, dz: number, times: number[]][] = [
  [-1.05, 0.2, [0.5, 1.9, 4.6, 6.0, 8.7, 10.1, 12.8, 14.2]],
  [0.6, 0.22, [1.1, 3.3, 5.4, 7.3, 9.6, 11.5, 13.6, 15.4]],
  [1.25, -0.16, [0.9, 2.6, 5.0, 8.1, 10.7, 13.1]],
];

// Heat shimmer: small warm crescents wavering up off the whole stream, thinning out; sparks hop off and fall back.
const shimmer: Emitter = {
  id: 'shimmer', sub: true, anchor: 'source', loop: false, maxParticles: 24, lifetime: [0.45, 0.55], speed: 0,
  size: [0.1, 0.13], rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.12 }, space: 'world',
  rotation: [-15, 15], velocity: [0, 0.6, 0], noise: { strength: 0.2, frequency: 1.6, scrollSpeed: 0.6, octaves: 1 },
  colorOverLifetime: bandsAt([[0, mute(F[3]!, 0.3), 0.0], [0.12, mute(F[3]!, 0.3), 0.4], [0.55, mute(F[2]!, 0.3), 0.22], [0.85, F[2]!, 0.0]]),
  sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.4]],
  render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
};
const spark: Emitter = {
  id: 'spark', sub: true, anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.45, 0.55], speed: [0.1, 0.3],
  size: [0.055, 0.07], rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.1 }, space: 'world',
  velocity: [0.1, 1.3, 0], gravity: 3.5,
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.4, F[3]!, 1], [0.8, F[2]!, 1]]),
  sizeOverLifetime: [[0, 1], [0.85, 0.8], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
};
const ALONG = [-1.5, -0.95, -0.35, 0.25, 0.85, 1.4];

const above: Emitter[] = [
  ...BUBBLES.flatMap(([d, i, times], k) => [
    hop(`bubble_${k}`, 'bubble', along(d, i), { times }),
    hop(`pop_${k}`, 'pop_ring', along(d, i), { times, delay: POP_DELAY }),
  ]),
  ...LICKS.map(([d, i, times], k) => hop(`licks_${k}`, 'lick', along(d, i), { times })),
  ...ALONG.map((d, k) => hop(`shimmer_${k}`, 'shimmer', along(d, k % 2 ? -0.06 : 0.08), { rate: 1.6 + (k % 3) * 0.4 })),
  ...[-1.1, 0.1, 1.0].map((d, k) => hop(`sparks_${k}`, 'spark', along(d, 0.02), { rate: 1.4 + k * 0.3 })),
  bubble, popRing, lick, shimmer, spark,
];

/** Light: a slow, gentle breath over the whole period, same value at both ends. */
const breath: Curve = [[0, 1.0], [0.2, 1.1], [0.45, 0.94], [0.7, 1.08], [0.88, 0.97], [1, 1.0]];

const veins = (dir: 1 | -1, seed: number) => ({
  nodes: [
    { node: 'noise' as const, scale: 0.5, scroll: [(dir * 2) / P, 0] as [number, number], octaves: 2 as const, seed },
    { node: 'ramp' as const, input: 'mask' as const, gradient: bandsAt([[0, F[2]!, 1], [0.6, F[3]!, 1], [0.75, F[4]!, 1]]) },
  ],
});

export default defineEffect({
  id: 'environment_loop/lava_flow',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // The stream: noise cut into hard bands, orange with yellow and cream veins, scrolling two whole tiles per period
    // downstream (the far pieces' uv runs the other way, so they scroll the other way, with their own seed).
    veins: veins(1, 5),
    veins_f: veins(-1, 13),
    // Crust plates: two slate bands with a lighter top, cracked where the noise drops below the cut, with a red-hot
    // rim along each crack. Each plate has its own size and turn, so no two show the same pattern.
    crust: {
      nodes: [
        { node: 'noise', scale: 0.45, scroll: [0, 0], octaves: 2, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, CRUST[0], 1], [0.6, CRUST[1], 1]]) },
        { node: 'dissolve', from: 0.34, to: 0.34, edge: 0.05, edgeColor: F[1]! },
      ],
    },
  },
  emitters: [...placers, ...pieces.n, ...pieces.f, ...plates, ...above],
  lights: [{ id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: breath, range: 1.4 }],
});
