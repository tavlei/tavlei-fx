// world_ui/interact_glint, toon (neutral; idle): a small periodic glint on a usable object. Once per loop a
// four-point star (dark outline shell, muted body, near-white core) twinkles on the object: it squashes in, pops past
// its size with a small turn and a pale flash, and shrinks away in steps, while a tiny second star and a few clean
// sparks wink beside it and a thin ring snaps out. A faint two-step halo behind it gives the idle tier's blurry
// read. Between glints it is quiet; every piece starts and ends at zero size, so the loop is seamless. Side rig view.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s). */
const P = 1.6;
const c = { ink: SLATE[0], body: '#f0b840', hi: '#ffe39a', core: '#fffaf0', shade: SLATE[0] };

/** Frame k (1..12) as a fraction of the period. */
const F = (k: number) => (k - 0.5) / 12;
/** The glint: dead until frame 4, snaps in, pops, shrinks away in steps by frame 9. Zero at both ends. */
const G0 = 0.2;
const B = 0.62;
const GLINT: Curve = [[0, B], [G0, B], [G0 + 0.012, 0.35], [G0 + 0.03, 0.5], [G0 + 0.05, 1.25], [G0 + 0.08, 1],
  [G0 + 0.16, 1], [G0 + 0.17, 0.85], [G0 + 0.21, 0.85], [G0 + 0.22, 0.7], [G0 + 0.26, 0.7], [G0 + 0.3, B], [1, B]];
/** Small star: winks a little after the main one. */
const G1 = G0 + 0.09;
const MINI: Curve = [[0, 0.3], [0.1, 1.2], [0.25, 1], [0.6, 1], [0.7, 0.5], [0.9, 0.5], [1, 0]];
const HALO: Curve = [[0, 0.7], [G0, 0.7], [G0 + 0.012, 1.2], [G0 + 0.05, 1.2], [G0 + 0.06, 1], [G0 + 0.16, 1], [G0 + 0.17, 0.85],
  [G0 + 0.23, 0.85], [G0 + 0.3, 0.7], [1, 0.7]];
const FLASH: [number, number] = [G0 + 0.01, G0 + 0.08];

const BILL = (texture: 'star' | 'disc' | 'ring_hard') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** One persistent particle per period (reborn in the same state). */
const one = (id: string, size: number, curve: Curve, extra: Partial<Emitter> & Pick<Emitter, 'render'>): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0, size,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: curve,
  colorOverLifetime: [], ...extra, id,
});
const AT = (G0 + 0.01) * P;

const emitters: Emitter[] = [];
const colours: Record<string, Gradient> = {};
const add = (e: Emitter, g: Gradient) => { emitters.push(e); colours[e.id] = g; };
const flashing = (base: string, hot: string, a = 1) => bandsAt([[0, base, a], [FLASH[0], hot, a], [FLASH[1], base, a]]);

// Back to front: halo, ring, mini star, main star (ink, body, core), sparks.
add(one('halo', 1.0, HALO, { render: { ...BILL('disc'), order: -2 } }), bandsAt([[0, c.shade, 0.35]]));
/** The small star is born a beat after the main one and drifts up-right to sit beside it. */
const mini = (id: string, size: number, order: number): Emitter => ({
  ...one(id, size, MINI, { render: { ...BILL('star'), order } }), lifetime: 0.34, bursts: [{ time: G1 * P, count: 1 }],
  velocity: [1.0, 0.85, 0], rotation: [8, 8],
});
add(mini('mini_ink', 0.4, -1), bandsAt([[0, c.ink, 1]]));
add(mini('mini', 0.3, 0), bandsAt([[0, c.hi, 1]]));
add(one('star_ink', 1.1, GLINT, { render: { ...BILL('star'), order: -1 } }), bandsAt([[0, c.ink, 1]]));
add(one('star', 0.86, GLINT, { render: BILL('star') }), flashing(c.body, c.hi));
add(one('star_core', 0.34, GLINT, { render: { ...BILL('star'), order: 1 } }), flashing(c.hi, c.core));
add({
  id: 'ring', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.28, speed: 0, size: 0.9, rate: 0,
  bursts: [{ time: AT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.12]], render: { ...BILL('ring_hard'), order: -1 },
}, bandsAt([[0, c.hi, 0.9], [0.45, c.body, 0.6], [0.75, c.ink, 0.3]]));
add({
  id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: [0.3, 0.38], speed: [0.7, 1.0],
  size: [0.1, 0.13], rate: 0, bursts: [{ time: AT, count: 6 }], shape: { type: 'sphere', radius: 0.2 },
  space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [0.7, 0.8], [1, 0]],
  render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
}, bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.body, 0.8]]));

export default defineEffect({
  id: 'world_ui/interact_glint',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: colours } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colours[e.id]! })),
});
