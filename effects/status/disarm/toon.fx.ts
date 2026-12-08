// status/disarm, toon (physical; basic): a unit whose weapon grip is broken. Loop: a faint grey flicker puffs on and off
// around both hands (dark outline under a grey body, stepped alpha), and every so often a pale glint snaps on the weapon
// tip and splits into two small stars that drift apart with a couple of bits. Proc (disarm lands): a spark knock at the
// weapon hand (pale star, quick ring, stretched sparks), small triangle bits and grey puffs flung out from both hands.
// Basic tier: small, muted bronze and warm grey. Numbers are art, tuned by eye on the factory renders; none is a target.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml physical ramp, dark to light, muted for the basic tier (the pale flash stays). */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.35) : c));
/** Grey flicker: pale and dark warm grey. */
const G = ['#a39b92', '#6b645d'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const LOOP = 1.6;
const SEED = 0.05;
/** Hands and weapon tip (source is the waist). */
const HAND_L: Vec3 = [-0.4, 0.05, 0.08];
const HAND_R: Vec3 = [0.4, 0.05, 0.08];
/** The disarm sign (a ring with a slash) floats at chest height in front of the unit; every burst fires from it. */
const SIGN: Vec3 = [0, 0.5, 0.15];
const TIP: Vec3 = [SIGN[0] + 0.45, SIGN[1] + 0.4, 0.2];
const POP: Curve = [[0, 0.3], [0.1, 1.25], [0.2, 0.95], [0.3, 1], [0.92, 1], [1, 0.92]];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const bit = (order?: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: 0, outer: 0.5, segments: 3 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order ? { order } : {}),
});
const bill = (texture: 'disc' | 'puff' | 'ring_hard' | 'star' | 'flash', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}),
});
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('disc'), ...o,
});

// ---- Loop: grey flicker at each hand (outline under body, stepped alpha), offset in time per hand.
const FLICK: Curve = [[0, 0.5], [0.12, 1.15], [0.3, 1], [0.6, 0.85], [1, 0.7]];
const flicker = (side: 'l' | 'r', at: Vec3, times: number[]): Emitter[] => [
  carrier(`flick_${side}_seed`, at, [`flick_${side}_ol`, `flick_${side}`], {
    phase: 'loop', loop: true, bursts: times.map((t) => ({ time: t - SEED, count: 1 })), maxParticles: 4,
  }),
  em({
    id: `flick_${side}_ol`, sub: true, lifetime: 0.4, size: 0.42, maxParticles: 3, bursts: [{ time: 0, count: 1 }], rotation: side === 'l' ? 20 : 200,
    colorOverLifetime: bandsAt([[0, P[0]!, 0.6], [0.25, P[0]!, 0], [0.4, P[0]!, 0.6], [0.75, P[0]!, 0.25]]),
    sizeOverLifetime: FLICK, render: bill('puff'),
  }),
  em({
    id: `flick_${side}`, sub: true, lifetime: 0.4, size: 0.34, maxParticles: 3, bursts: [{ time: 0, count: 1 }], rotation: side === 'l' ? 20 : 200,
    colorOverLifetime: bandsAt([[0, G[0], 0.4], [0.25, G[0], 0], [0.4, G[1], 0.4], [0.75, G[1], 0.2]]),
    sizeOverLifetime: FLICK, render: bill('puff', 1),
  }),
];

// ---- Loop: the disarm sign. A bronze ring on a dark outline ring pops in, then a pale slash cuts across it; held all loop.
const SIGN_LIFE = LOOP - SEED;
const SL = capsule([-0.27, 0.27, 0], [0.27, -0.27, 0], 0.09, { drift: 0.01, reach: 0.045 });
const slashPos: Vec3 = [SIGN[0] + SL.head[0], SIGN[1] + SL.head[1], SIGN[2] + 0.02];
const sign: Emitter[] = [
  carrier('sign_seed', SIGN, ['sign_ol', 'sign_ring'], { phase: 'loop', loop: true, bursts: [{ time: 0, count: 1 }] }),
  carrier('slash_seed', slashPos, ['slash_ol', 'slash'], { phase: 'loop', loop: true, bursts: [{ time: 0, count: 1 }] }),
  em({
    id: 'sign_ol', sub: true, lifetime: SIGN_LIFE, size: 1.12, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[0]!, 1]]), sizeOverLifetime: POP, render: bill('ring_hard'),
  }),
  em({
    id: 'sign_ring', sub: true, lifetime: SIGN_LIFE, size: 1, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.5, P[2]!, 1]]), sizeOverLifetime: POP, render: bill('ring_hard', 1),
  }),
  ...([['slash_ol', 0.13, P[0]!, 2], ['slash', 0.09, P[4]!, 3]] as const).map(([id, w, c, o]) => {
    const k = capsule([-0.27, 0.27, 0], [0.27, -0.27, 0], w, { drift: 0.01, reach: 0.045 });
    return em({
      id, sub: true, lifetime: SIGN_LIFE - 0.1, size: w, maxParticles: 1, bursts: [{ time: 0.1, count: 1 }], velocity: k.velocity,
      colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 0.2], [0.06, 1.2], [0.14, 1], [1, 1]],
      render: { mode: 'stretched', stretch: k.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order: o },
    });
  }),
];
// A dropped blade: dark outline under a pale streak, tumbles down out of the sign.
const blade = (id: string, w: number, c: string, o: number): Emitter => em({
  id, sub: true, lifetime: 0.7, size: w, maxParticles: 1, bursts: [{ time: 0.1, count: 1 }], velocity: [0.35, 0.1, 0], gravity: 3, rotation: 250,
  colorOverLifetime: bandsAt([[0, c, 1], [0.6, c, 0.7]]), sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.3, 1], [0.85, 1], [0.86, 0], [1, 0]],
  render: bill('streak', o),
});
const drop: Emitter[] = [
  carrier('drop_seed', [SIGN[0] + 0.2, SIGN[1] - 0.25, 0.2], ['drop_ol', 'drop'], { phase: 'loop', loop: true, bursts: [{ time: 0.45, count: 1 }] }),
  blade('drop_ol', 0.52, P[0]!, 2),
  blade('drop', 0.42, P[3]!, 3),
];

// ---- Loop: a glint snaps on the weapon tip, then splits into two small stars that drift apart; one bit falls off.
const GLINT_AT = [0.5];
const glint = (k: number, t: number): Emitter[] => [
  carrier(`glint_${k}_seed`, TIP, [`glint_${k}_ol`, `glint_${k}`, `glint_${k}_a`, `glint_${k}_b`, `glint_${k}_bit`], {
    phase: 'loop', loop: true, bursts: [{ time: t - SEED, count: 1 }],
  }),
  em({
    id: `glint_${k}_ol`, sub: true, lifetime: 0.14, size: 0.46, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[1]!, 1]]), sizeOverLifetime: [[0, 0.3], [0.25, 1.35], [0.45, 0.95], [1, 1]], render: bill('star', 1),
  }),
  em({
    id: `glint_${k}`, sub: true, lifetime: 0.14, size: 0.36, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[4]!, 1], [0.5, P[3]!, 1]]), sizeOverLifetime: [[0, 0.3], [0.25, 1.35], [0.45, 0.95], [1, 1]], render: bill('star', 2),
  }),
  ...(['a', 'b'] as const).map((s) => em({
    id: `glint_${k}_${s}`, sub: true, lifetime: 0.3, size: 0.2, maxParticles: 1, bursts: [{ time: 0.14, count: 1 }],
    velocity: [s === 'a' ? -0.45 : 0.45, s === 'a' ? 0.25 : -0.1, 0], rotation: s === 'a' ? 15 : 60,
    colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.5, P[2]!, 0.8], [0.8, P[1]!, 0.45]]),
    sizeOverLifetime: [[0, 0.8], [0.15, 1.1], [0.6, 0.8], [0.62, 0.5], [0.9, 0.5], [0.92, 0], [1, 0]], render: bill('star', 2),
  })),
  em({
    id: `glint_${k}_bit`, sub: true, lifetime: 0.45, size: 0.1, maxParticles: 2, bursts: [{ time: 0.14, count: 1 }],
    speed: [0.3, 0.5], shape: { type: 'sphere', radius: 0.04 }, velocity: [0.15, 0.2, 0], gravity: 5, rotation3d: [[60, 120], [0, 360], [0, 360]],
    textureSheet: SOLID, colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.3, P[2]!, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.8, 0.7], [0.81, 0], [1, 0]], render: bit(1),
  }),
];

// ---- Proc: spark knock at the weapon hand; bits and grey puffs flung from both hands.
const knock: Emitter[] = [
  carrier('knock_seed', SIGN, ['knock_ring', 'knock_flash', 'knock_sparks_ol', 'knock_sparks', 'bits_r'], { phase: 'proc' }),
  carrier('puff_seed', SIGN, ['bits_l', 'puffs_l'], { phase: 'proc' }),
  em({
    id: 'knock_ring', sub: true, lifetime: 0.24, size: 0.7, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[3]!, 0.9], [0.3, P[2]!, 0.6], [0.65, P[1]!, 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 1.05], [1, 1.15]], render: bill('ring_hard', 1),
  }),
  em({
    id: 'knock_flash', sub: true, lifetime: 0.14, size: 0.85, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 12,
    colorOverLifetime: bandsAt([[0, P[4]!, 1], [0.5, P[3]!, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.7]], render: bill('star', 3),
  }),
  em({
    id: 'knock_sparks_ol', sub: true, lifetime: [0.26, 0.32], size: [0.075, 0.085], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    speed: [1.6, 2.2], shape: { type: 'sphere', radius: 0.05 }, velocity: [0.6, 0.4, 0], gravity: 3,
    colorOverLifetime: bandsAt([[0, P[1]!, 1], [0.6, P[1]!, 0.6]]), sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'knock_sparks', sub: true, lifetime: [0.26, 0.32], size: [0.045, 0.055], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    speed: [1.6, 2.2], shape: { type: 'sphere', radius: 0.05 }, velocity: [0.6, 0.4, 0], gravity: 3,
    colorOverLifetime: bandsAt([[0, P[4]!, 1], [0.3, P[3]!, 1], [0.6, P[2]!, 0.8]]), sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
];
const bits = (side: 'l' | 'r', dir: number): Emitter => em({
  id: `bits_${side}`, sub: true, lifetime: [0.42, 0.52], size: [0.1, 0.14], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
  speed: [0.7, 1.1], shape: { type: 'sphere', radius: 0.06 }, velocity: [dir * 0.9, 0.8, 0.3], gravity: 6, rotation3d: [[60, 120], [0, 360], [0, 360]],
  textureSheet: SOLID, colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.15, P[2]!, 1], [0.6, P[1]!, 0.9]]),
  sizeOverLifetime: [[0, 0.5], [0.1, 1.2], [0.25, 1], [0.85, 0.65], [0.86, 0], [1, 0]], render: bit(1),
});
const puffs = (side: 'l' | 'r', dir: number): Emitter => em({
  id: `puffs_${side}`, sub: true, lifetime: 0.5, size: 0.28, maxParticles: 2, bursts: [{ time: 0, count: 1 }], velocity: [dir * 0.8, 0.1, 0], rotation: dir > 0 ? 40 : 160,
  colorOverLifetime: bandsAt([[0, G[0], 0.4], [0.4, G[1], 0.3], [0.7, G[1], 0.15]]),
  sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 1.05], [0.62, 0.7], [0.85, 0.7], [0.86, 0], [1, 0]], render: bill('puff'),
});
knock.push(bits('l', -1), bits('r', 1), puffs('l', -1));

const emitters: Emitter[] = [
  ...knock.filter((e) => e.id.startsWith('puff')),
  ...flicker('l', HAND_L, [0.3, 1.0]),
  ...flicker('r', HAND_R, [0.65, 1.35]),
  ...sign,
  ...drop,
  ...GLINT_AT.flatMap((t, k) => glint(k, t)),
  ...knock.filter((e) => !e.id.startsWith('puff')),
];

export default defineEffect({
  id: 'status/disarm',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
});
