// environment_loop/lava_flow, toon (fire; idle): a slow lava stream crossing the ground from near one frame edge to
// near the other, seen from the elevated rig view. The stream is a chain of staggered crescent pieces: near pieces
// bulge toward the camera, far pieces away, so it swells and pinches and its two banks never mirror each other.
// Layers, bottom to top: a cooled dark-red bank; an orange stream with a yellow current along its middle; a crust of
// warm slate plates cut by a noise material, with red-hot crack rims, drifting slowly along the flow. The cracks beat
// brighter every three review frames. Above the surface: heat-shimmer crescents wavering up along the stream, short
// flame licks at the hottest spots, bubbles that swell and pop with a ring, and sparks hopping off; a warm light
// breathes. Seamless loop: one loop phase of P s; the stream pieces live one beat and are reborn identical, the crust
// noise scrolls one whole tile per period, the beat divides the period, and every particle above the surface lives
// under P / 24 s, so frame 1 already shows the steady state. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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


/** Loop period (s): the crust noise moves one whole tile per period (slow); 12 review frames, one every P / 12 s. */
const P = 16;
/** Glow beat (s): three review frames long, so it divides the period and the frames catch it at the same phases. */
const BEAT = P / 4;
const CRUST = ['#5c4545', '#705654'] as const;
const BANK = mute('#6a2a20', 0.15);
/** Crust noise level below which the crust is cut away (the cracks). */
const CUT = 0.47;
const PLACE_LIFE = 0.05;

/** The stream runs along x through the placement point, built from crescents: each is nearly straight on one edge (a
 * big radius RC, laid on the centre line) and bulges `w` m out on the other, tapering at both tips. Near pieces bulge
 * toward the camera, far pieces away; they are staggered along x, so the stream swells and pinches and its two banks
 * never mirror each other. Each piece is laid by a hidden carrier; pieces of one shape are one emitter (one draw). */
const RC = 8;
const ARC = 11.5;
/** Near and far piece widths (m): the near bank bulges further. */
const W_NEAR = 0.42;
const W_FAR = 0.31;
/** The two edges overlap this much on the centre line, so no gap shows between them. */
const OVERLAP = 0.03;
/** Piece centres along x (m): near pieces and far pieces, staggered; the stream ends taper near the frame edges. */
const NEAR_X = [-1.22, -0.05, 1.0];
const FAR_X = [-0.88, 0.3, 1.2];
/** A point on the stream at `x`, `dz` m off the centre line (world offset from the placement point). */
const along = (x: number, dz: number): [number, number, number] => [x, 0.02, dz];
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Plain white, full alpha: the crust's colour comes from its material. */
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

/** Over one particle life (one beat): the glow is bright for a third of it, the same colour at both ends. */
const beat = (base: string, hot: string): Gradient => bandsAt([[0, base, 1], [0.45, hot, 1], [0.78, base, 1]]);

const shapes = (side: Side, w: number): Emitter[] => [
  piece('bank', side, RC + 0.05, w + 0.1, ARC + 1.4, bandsAt([[0, BANK, 1]]), -4),
  piece('stream', side, RC, w, ARC, beat(F[2]!, F[3]!), -3),
  // The yellow current hugs the centre line.
  piece('current', side, RC, w * 0.34, ARC * 0.78, beat(F[3]!, F[4]!), -3),
  // The crust stops short of the outer bank, so a molten margin shows along it.
  piece('crust', side, RC, w * 0.82, ARC * 0.92, bandsAt([[0, '#ffffff', 1]]), -2, 'crust'),
];
const pieces: Record<Side, Emitter[]> = { n: shapes('n', W_NEAR), f: shapes('f', W_FAR) };
const place = (side: Side, x: number, k: number): Emitter => ({
  // Hidden carrier: once per beat it flies to the piece's circle centre and lays the piece there (each lives one beat,
  // so they hand over with no gap).
  id: `place_${side}${k}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: PLACE_LIFE, speed: 0,
  size: 0.01, rate: 0, bursts: [0, 1, 2, 3].map((b) => ({ time: b * BEAT, count: 1 })), shape: { type: 'point' },
  space: 'world', velocity: carry([x, 0, side === 'n' ? RC - OVERLAP / 2 : -RC + OVERLAP / 2], PLACE_LIFE),
  colorOverLifetime: bandsAt([[0, '#000000', 0]]),
  subEmitters: pieces[side].map((p) => ({ trigger: 'death' as const, emitter: p.id })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const placers: Emitter[] = [...NEAR_X.map((x, k) => place('n', x, k)), ...FAR_X.map((x, k) => place('f', x, k))];

/** A hidden carrier that hops to `at` and fires `sub` there `delay` s after each burst (or steadily at `rate`). */
const hop = (id: string, sub: string, at: [number, number, number], o: { times?: number[]; rate?: number; delay?: number }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: PLACE_LIFE + (o.delay ?? 0), speed: 0,
  size: 0.01, rate: o.rate ?? 0, bursts: (o.times ?? []).map((time) => ({ time, count: 1 })), shape: { type: 'point' },
  space: 'world', velocity: carry(at, PLACE_LIFE + (o.delay ?? 0)),
  colorOverLifetime: bandsAt([[0, '#000000', 0]]), subEmitters: [{ trigger: 'death', emitter: sub }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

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
/** Bubble spots [angle, inset] and their uneven times within the period. */
const BUBBLES: [x: number, dz: number, times: number[]][] = [
  [-1.2, 0.12, [0.3, 2.9, 5.1, 8.4, 10.2, 13.5]],
  [-0.3, -0.1, [1.2, 3.6, 6.3, 7.5, 9.9, 12.1, 14.6]],
  [0.75, 0.14, [0.8, 4.4, 6.9, 11.3, 15.2]],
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
  [-1.05, 0.05, [0.5, 1.9, 4.6, 6.0, 8.7, 10.1, 12.8, 14.2]],
  [0.6, 0.06, [1.1, 3.3, 5.4, 7.3, 9.6, 11.5, 13.6, 15.4]],
  [1.25, -0.04, [0.9, 2.6, 5.0, 8.1, 10.7, 13.1]],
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

/** Light: a slow breath on the glow beat, same value at both ends. */
const breath: [number, number][] = Array.from({ length: 4 * 3 + 1 }, (_, i) => [i / 12, [1.0, 1.25, 0.95][i % 3]!] as [number, number]);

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
    // The crust: coarse noise cut into hard bands (slate plates with a lighter top), cut away below CUT so the stream
    // shows through, with a red-hot rim at the cut; it scrolls one whole tile per period along the flow.
    crust: {
      nodes: [
        { node: 'noise', scale: 0.5, scroll: [1 / P, 0], octaves: 2, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, CRUST[0], 1], [0.6, CRUST[1], 1]]) },
        { node: 'dissolve', from: CUT, to: CUT, edge: 0.045, edgeColor: F[1]! },
      ],
    },
    // The far pieces: their uv runs the other way along the flow, so they scroll the other way (and have their own seed).
    crust_f: {
      nodes: [
        { node: 'noise', scale: 0.5, scroll: [-1 / P, 0], octaves: 2, seed: 11 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, CRUST[0], 1], [0.6, CRUST[1], 1]]) },
        { node: 'dissolve', from: CUT, to: CUT, edge: 0.045, edgeColor: F[1]! },
      ],
    },
  },
  emitters: [...placers, ...pieces.n, ...pieces.f, ...above],
  lights: [{ id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: breath, range: 1.4 }],
});
