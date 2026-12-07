// sky_strike/arrow_rain, toon (fire, physical): a volley of arrows rains into a circle (damage). Telegraph: a thick
// saturated ring (dark outline, bright amber body) drops onto the ground around the target circle, closing in a little
// as it lands, and a thinner inner ring closes in from the edge to the centre twice; travel: a dense cloud of thin dark-outlined arrows slants
// in from the upper left and behind, wave after wave; impact: each arrow strikes and sticks in the ground at its slant, a small
// dust kick with a dark rim pops where the arrows land and a few hot chips (fire: embers, physical: grit) jump;
// the shafts sink into the ground to short stubs as they hit (none hangs in the air), the ring fades as the last ones
// land; linger: the stubs stand a moment and shrink out one after another (a few late ones stand longest), a low
// dust haze hugs the ground over the circle and darkens; dissipation: every haze puff stays opaque and flat and
// collapses (size to 0) where it lies, so nothing ends as see-through circles.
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
/** Flat ground rings: ring meshes in the ground plane filled with a held full-alpha cell of `disc`. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1,
});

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
/** Telegraph ring: radius (m), life (s; it fades out over f7-f8 as the last arrows land). */
const RING = R * 0.98;
const RING_LIFE = 1.75;
/** Screen slant of the arrows (degrees, billboard rotation): the streak's pointed end leads, down and to the right. */
const SLANT = 118;
const SUBS = ['kick_back', 'kick', 'arrow_back', 'arrow', 'chips'];
/** A few late arrows also leave a long-standing stub (same fall, landing at STUB_AT of a longer life), so stuck shafts
 * still stand in the ground under the haze through the linger. */
const STUB_AT = 0.4;
const STUB_LIFE = FALL / (STUB_AT - 0.02);
const STUBS = SPOTS.map((_, k) => k).filter((k) => (k * 17) % N >= 36 && k % 2 === 0);

const look = (p: Palette): Record<string, Gradient> => {
  // Dust in one hue, a step under the element's body, darkening as it settles.
  const dust = mix(p[2], ASH, 0.5);
  const dustDark = mix(p[1], ASH, 0.45);
  // Full from the first frame (the drop is a scale pop), held while the arrows land, then a short fade as it closes in.
  const ringFade = (c: string, a: number): Gradient => [
    { t: 0, color: c, a }, { t: 0.84, color: c, a }, { t: 1, color: c, a: 0 },
  ];
  return {
    ring_back: ringFade(p[0], 1),
    ring: ringFade(p[3], 1),
    ring_close_back: [{ t: 0, color: p[0], a: 1 }, { t: 0.8, color: p[0], a: 1 }, { t: 1, color: p[0], a: 0 }],
    ring_close: [{ t: 0, color: p[2], a: 1 }, { t: 0.8, color: p[2], a: 1 }, { t: 1, color: p[2], a: 0 }],
    ...Object.fromEntries(SPOTS.map((_, i) => [`carrier${i}`, bandsAt([[0, p[0], 0]])])),
    haze_back: bandsAt([[0, mix(p[0], ASH, 0.3), 1]]),
    haze: bandsAt([[0, dust, 1], [0.4, dustDark, 1]]),
    kick_back: bandsAt([[0, p[0], 0], [LAND_AT, p[1], 1], [0.7, mix(p[0], ASH, 0.3), 1]]),
    kick: bandsAt([[0, p[3], 0], [LAND_AT, p[3], 1], [0.68, dust, 1]]),
    arrow_back: bandsAt([[0, p[0], 1]]),
    arrow: bandsAt([[0, p[3], 1], [LAND_AT, p[2], 1], [0.85, p[1], 1]]),
    stub_back: bandsAt([[0, p[0], 1]]),
    stub: bandsAt([[0, p[3], 1], [0.7, p[2], 1]]),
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
/** On landing the shaft sinks to a short stub (half its length sits in the ground), so no arrow hangs above the dust. */
const shaft: [number, number][] = [[0, 0], [SHOW_AT, 0], [SHOW_AT + 0.07, 1], [LAND_AT - 0.02, 1], [LAND_AT + 0.04, 0.4], [0.82, 0.38], [1, 0]];

/** Haze: grows in, holds, then collapses to nothing (opaque all the way, no alpha thinning). */
const HAZE_SIZE: [number, number][] = [[0, 0.3], [0.3, 1], [0.55, 1.1], [0.72, 0.85], [0.86, 0.45], [1, 0]];
/** Long stub: hidden while falling (the arrow covers it), a stub the moment it lands, standing, then shrinking out. */
const stubSize: [number, number][] = [[0, 0], [STUB_AT - 0.005, 0], [STUB_AT + 0.02, 0.4], [STUB_AT + 0.12, 0.5], [0.86, 0.48], [1, 0]];

// Draw order: the ground rings (order -1), carriers (unseen), haze, kicks, arrows (back then front), chips on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: a thick outlined ring lands on the ground around the circle (closing in a touch), and a thin inner ring
  // closes from the edge to the centre twice; the ring fades as the last arrows land.
  em({
    id: 'ring_back', phase: 'telegraph', lifetime: RING_LIFE, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1.25], [0.06, 0.97], [0.1, 1], [0.8, 1], [1, 0.8]], render: flatRing(RING * 0.86, RING * 1.05),
  }),
  em({
    id: 'ring', phase: 'telegraph', lifetime: RING_LIFE, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1.25], [0.06, 0.97], [0.1, 1], [0.8, 1], [1, 0.8]], render: flatRing(RING * 0.9, RING * 1.01),
  }),
  em({
    id: 'ring_close_back', phase: 'telegraph', lifetime: 0.3, size: 1, textureSheet: SOLID, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }, { time: 0.28, count: 1 }],
    sizeOverLifetime: [[0, 0.95], [1, 0.25]], render: flatRing(RING * 0.77, RING * 0.9),
  }),
  em({
    id: 'ring_close', phase: 'telegraph', lifetime: 0.3, size: 1, textureSheet: SOLID, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }, { time: 0.28, count: 1 }],
    sizeOverLifetime: [[0, 0.95], [1, 0.25]], render: flatRing(RING * 0.8, RING * 0.87),
  }),
  // Carriers: unseen, each climbs to its arrow's start point high over the left and releases the arrow there.
  ...SPOTS.map(({ x, z, t }, i) => em({
    id: `carrier${i}`, phase: 'telegraph', lifetime: TC, size: 0.01, space: 'world', maxParticles: 1,
    velocity: [(x + AX) / TC, VCY, (z + AZ) / TC], gravity: GC, bursts: [{ time: VOLLEY_AT - TC + t, count: 1 }],
    subEmitters: [...SUBS, ...(STUBS.includes(i) ? ['stub_back', 'stub'] : [])].map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  })),
  // Linger: a low dust haze hugging the ground over the circle, dark-rimmed, darkening, thinning out (alpha) last.
  em({
    id: 'haze_back', phase: 'impact', lifetime: [1.0, 1.15], size: [0.82, 0.98], maxParticles: 20, speed: [0.2, 0.5],
    bursts: [{ time: 0.12, count: 9 }, { time: 0.26, count: 8 }], shape: { type: 'circle', radius: R * 0.7 }, space: 'world', velocity: [0.25, 0.1, 0], rotation: [0, 360],
    sizeOverLifetime: HAZE_SIZE, render: sprite('puff'),
  }),
  em({
    id: 'haze', phase: 'impact', lifetime: [1.0, 1.15], size: [0.66, 0.8], maxParticles: 20, speed: [0.2, 0.5],
    bursts: [{ time: 0.12, count: 9 }, { time: 0.26, count: 8 }], shape: { type: 'circle', radius: R * 0.7 }, space: 'world', velocity: [0.25, 0.1, 0], rotation: [0, 360],
    sizeOverLifetime: HAZE_SIZE, render: sprite('puff'),
  }),
  // Dust kicks: fall unseen with their arrow and open as small lobed puffs where it lands.
  em({ id: 'kick_back', ...arrowSub, size: 0.42, rotation: 30, sizeOverLifetime: opens(1, 0.8), render: sprite('puff') }),
  em({ id: 'kick', ...arrowSub, size: 0.32, rotation: 30, sizeOverLifetime: opens(1, 0.8), render: sprite('puff') }),
  // Arrows: thin streaks with a dark outline at the fall's slant; they stop stuck in the ground and shrink out.
  em({ id: 'arrow_back', ...arrowSub, size: 0.6, rotation: SLANT, sizeOverLifetime: shaft, render: sprite('streak') }),
  em({ id: 'arrow', ...arrowSub, size: 0.48, rotation: SLANT, sizeOverLifetime: shaft, render: sprite('streak') }),
  // Long stubs: a few late arrows stay stuck in the ground through the linger (same streak and slant, outlined).
  em({ id: 'stub_back', ...arrowSub, lifetime: STUB_LIFE, maxParticles: STUBS.length, size: 0.6, rotation: SLANT, sizeOverLifetime: stubSize, render: sprite('streak') }),
  em({ id: 'stub', ...arrowSub, lifetime: STUB_LIFE, maxParticles: STUBS.length, size: 0.48, rotation: SLANT, sizeOverLifetime: stubSize, render: sprite('streak') }),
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
