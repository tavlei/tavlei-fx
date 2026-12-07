// sky_strike/arrow_rain, toon (fire, physical): a volley of arrows rains into a circle (damage). Telegraph: the
// volley's dappled shadow pops in as lobed blots over the target circle; travel: a dense cloud of thin dark-outlined arrows slants
// in from the upper left and behind, wave after wave; impact: each arrow strikes and sticks in the ground at its slant, a small
// dust kick with a dark rim pops where the arrows land and a few hot chips (fire: embers, physical: grit) jump;
// linger: the stuck shafts stand a moment and shrink out one after another, a low dust haze hangs over the circle;
// dissipation: the haze shrinks out last.
// Each arrow is a sub emitter of its own unseen carrier, thrown from the target to the arrow's start point high over
// the left (no emitter offset in FXIR); all arrows share one slanted velocity and land on even spots over a disc centred
// on the target. Every arrow falls the same height, so each lands at the same share of its life (LAND_AT); ground
// collision stops it there and it stands stuck at its slant. Its dust kick and chip are sub emitters of the same
// carrier that fall unseen with it and open at LAND_AT, so they sit exactly where it hit. Elevated rig view. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  /** Tint fallback: a cool slate ramp (dark slate, mid body, light core), not pure grey. */
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}
const ASH = '#a9a5ae';

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, rotationOrder?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(rotationOrder === undefined ? {} : { order: rotationOrder }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** Each arrow starts at height H, AX to the left of and AZ behind its landing spot, with one velocity (VX, -VY0, VZ)
 * and gravity G; it lands FALL later. FALL solves H = VY0 t + G t^2 / 2. It shows from SHOW of its fall (growing in),
 * so every arrow is inside the view from its first frame. */
const AX = -1.8;
const AZ = -1.2;
const H = 3.5;
const VY0 = 2;
const SHOW = 0.7;
const G = 16;
const FALL = (-VY0 + Math.sqrt(VY0 * VY0 + 2 * G * H)) / G;
const VX = -AX / FALL;
const VZ = -AZ / FALL;
/** Share of an arrow's life spent falling; the rest it stands stuck (a little late, so every arrow is down by then). */
const LAND_AT = 0.6;
const LIFE = FALL / (LAND_AT - 0.02);
/** Landing spots: N arrows over a disc of radius R (golden-angle spiral, so the spread is even), and their release
 * times (s, from VOLLEY_AT) in a scrambled order so the hits pepper the circle instead of sweeping it. */
const N = 56;
const R = 1.55;
const SPOTS = Array.from({ length: N }, (_, k) => {
  const r = R * Math.sqrt((k + 0.5) / N);
  const a = k * 2.39996;
  return { x: r * Math.cos(a) * 0.9, z: r * Math.sin(a) * 0.85, t: (((k * 17) % N) / N) * 0.38 };
});
/** Unseen carriers: each thrown from the target with gravity GC dies at its arrow's start point, TC later. */
const GC = 120;
const VCY = Math.sqrt(2 * GC * H);
const TC = VCY / GC;
const VOLLEY_AT = 0.34;
/** Shadow dapples: spots over the circle and their pop-in times (s); the hop to each takes HOP. */
const HOP = 0.08;
const DAPPLES = Array.from({ length: 11 }, (_, k) => {
  const r = R * 0.95 * Math.sqrt((k + 0.5) / 11);
  const a = k * 2.39996 + 0.7;
  return { x: r * Math.cos(a) * 0.9, z: r * Math.sin(a) * 0.85, t: 0.025 * ((k * 4) % 11) };
});
/** Screen slant of the arrows (degrees, billboard rotation): the streak's pointed end leads, down and to the right. */
const SLANT = 118;
const SUBS = ['kick_back', 'kick', 'arrow_back', 'arrow', 'chips'];

const look = (p: Palette): Record<string, Gradient> => {
  const dust = mix(mix(p[2], ASH, 0.45), ASH, 0.3);
  return {
    ...Object.fromEntries(DAPPLES.map((_, i) => [`dapple_carrier${i}`, bandsAt([[0, p[0], 0]])])),
    dapple: [
      { t: 0, color: p[1], a: 0 }, { t: 0.1, color: p[1], a: 0.38 }, { t: 0.6, color: p[1], a: 0.42 }, { t: 0.72, color: p[1], a: 0.25 },
      { t: 0.86, color: p[1], a: 0.1 }, { t: 1, color: p[1], a: 0 },
    ],
    ...Object.fromEntries(SPOTS.map((_, i) => [`carrier${i}`, bandsAt([[0, p[0], 0]])])),
    haze_back: bandsAt([[0, mix(p[1], ASH, 0.3), 1]]),
    haze: bandsAt([[0, dust, 1], [0.5, mix(dust, ASH, 0.4), 1]]),
    kick_back: bandsAt([[0, p[0], 0], [LAND_AT, p[1], 1], [0.8, mix(p[1], ASH, 0.3), 1]]),
    kick: bandsAt([[0, p[3], 0], [LAND_AT, p[3], 1], [0.68, dust, 1]]),
    arrow_back: bandsAt([[0, p[0], 1]]),
    arrow: bandsAt([[0, p[3], 1], [LAND_AT, p[2], 1], [0.85, p[1], 1]]),
    chips: bandsAt([[0, p[4], 0], [LAND_AT, p[4], 1], [0.66, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

/** Every sub of a carrier starts at its point with the arrow's velocity, so all of an arrow's layers stay together. */
const arrowSub = {
  sub: true, space: 'world' as const, lifetime: LIFE, velocity: [VX, -VY0, VZ] as [number, number, number], gravity: G,
  maxParticles: N, collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 },
};
/** Hidden while falling, then open at LAND_AT. */
const opens = (peak: number, end: number) => [[0, 0], [LAND_AT - 0.005, 0], [LAND_AT, 0.5 * peak], [LAND_AT + 0.05, peak], [end, 0]] as [number, number][];
/** Arrow: full length in flight, stuck at its slant after landing, then shrinking out. */
const SHOW_AT = SHOW * (LAND_AT - 0.02);
const shaft: [number, number][] = [[0, 0], [SHOW_AT, 0], [SHOW_AT + 0.07, 1], [0.8, 0.95], [1, 0]];

// Draw order: the shadow dapples (order -1), carriers (unseen), haze, kicks, arrows (back then front), chips on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: the volley's dappled shadow, small lobed blots that pop in one after another over the target circle and
  // spread, then fade as the arrows land. Each is the death sub emitter of a quick unseen hop from the target.
  ...DAPPLES.map(({ x, z, t }, i) => em({
    id: `dapple_carrier${i}`, phase: 'telegraph', lifetime: HOP, size: 0.01, space: 'world', maxParticles: 1,
    velocity: [x / HOP, (GC * HOP) / 2, z / HOP], gravity: GC, bursts: [{ time: t, count: 1 }],
    subEmitters: [{ trigger: 'death', emitter: 'dapple' }], render: sprite('disc'),
  })),
  em({
    id: 'dapple', sub: true, space: 'world', lifetime: [1.05, 1.15], size: [0.75, 0.95], rotation: [0, 360], maxParticles: 12,
    sizeOverLifetime: [[0, 0.3], [0.1, 0.8], [0.6, 1], [1, 1.05]], render: flat('puff', -1),
  }),
  // Carriers: unseen, each climbs to its arrow's start point high over the left and releases the arrow there.
  ...SPOTS.map(({ x, z, t }, i) => em({
    id: `carrier${i}`, phase: 'telegraph', lifetime: TC, size: 0.01, space: 'world', maxParticles: 1,
    velocity: [(x + AX) / TC, VCY, (z + AZ) / TC], gravity: GC, bursts: [{ time: VOLLEY_AT - TC + t, count: 1 }],
    subEmitters: SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  })),
  // Linger: a low dust haze over the circle, dark-rimmed, shrinking out last.
  em({
    id: 'haze_back', phase: 'impact', lifetime: [0.95, 1.15], size: [0.66, 0.8], maxParticles: 12, speed: [0.2, 0.5],
    bursts: [{ time: 0.12, count: 6 }, { time: 0.26, count: 5 }], shape: { type: 'sphere', radius: R * 0.75 }, space: 'world', velocity: [0.3, 0.35, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1], [1, 0]], render: sprite('puff'),
  }),
  em({
    id: 'haze', phase: 'impact', lifetime: [0.95, 1.15], size: [0.55, 0.68], maxParticles: 12, speed: [0.2, 0.5],
    bursts: [{ time: 0.12, count: 6 }, { time: 0.26, count: 5 }], shape: { type: 'sphere', radius: R * 0.75 }, space: 'world', velocity: [0.3, 0.35, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1], [1, 0]], render: sprite('puff'),
  }),
  // Dust kicks: fall unseen with their arrow and open as small lobed puffs where it lands.
  em({ id: 'kick_back', ...arrowSub, size: 0.42, rotation: 30, sizeOverLifetime: opens(1, 0.9), render: sprite('puff') }),
  em({ id: 'kick', ...arrowSub, size: 0.32, rotation: 30, sizeOverLifetime: opens(1, 0.9), render: sprite('puff') }),
  // Arrows: thin streaks with a dark outline at the fall's slant; they stop stuck in the ground and shrink out.
  em({ id: 'arrow_back', ...arrowSub, size: 0.6, rotation: SLANT, sizeOverLifetime: shaft, render: sprite('streak') }),
  em({ id: 'arrow', ...arrowSub, size: 0.48, rotation: SLANT, sizeOverLifetime: shaft, render: sprite('streak') }),
  // Chips: a tiny hot star that pops at each landing.
  em({ id: 'chips', ...arrowSub, size: 0.2, rotation: 15, sizeOverLifetime: opens(1.3, 0.72), render: sprite('star', 1) }),
];

export default defineEffect({
  id: 'sky_strike/arrow_rain',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.45 },
    { name: 'travel', start: 0.45, end: 0.85 },
    { name: 'impact', start: 0.85, end: 1.35 },
    { name: 'linger', start: 1.35, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 26, seconds: 0.4 }] },
});
