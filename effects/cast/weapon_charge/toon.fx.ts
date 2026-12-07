// cast/weapon_charge, toon (fire, physical, lightning, neutral): a blade held up and slightly forward charges before a
// heavy swing. Anticipation: a banded blade of light (dark outline, a body band, a thin core) pops in along the blade
// line from guard to tip; three surges of energy (outlined streaks, each wider and lighter than the last) run up the
// blade from the guard, and each lands at the tip as a small twinkle; with every surge the blade bands step one band
// lighter and wider; one thin outlined ring closes in on the blade middle steadily over the whole charge; streaks are pulled in from all sides,
// more each beat. Crackle stars pop up along the blade, each spitting a pair of sparks that fall away under gravity. Release: the last surge reaches the tip and the tip flashes (a four-point star
// over a 45-degree cross star, the brightest, biggest frame, the hand-off), a ring is thrown out from the tip and fades out in steps, and
// sparks spray off and fall; the star shrinks out over two to three frames.
// Dissipation: the blade bands narrow out, the sparks bounce on the ground and shrink out. The blade line goes through
// the caster's feet (the anchor), so the surges can start there hidden; the blade bands and the tip flash sit on unseen
// carriers (bands.ts `carry`, `capsule`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `neutral` is the tint fallback: a cool slate ramp, not pure grey. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const ANTIC = 1.1;
const RELEASE_END = 1.3;
const END = 1.6;
/** Blade direction (unit, leaning a little forward to +x) and its guard and tip as distances from the feet along it. */
const U: Vec3 = [0.17, 0.9854, 0];
const GUARD = 0.3;
const TIP = 2.0;
const at = (s: number): Vec3 => [U[0] * s, U[1] * s, U[2] * s];
const CARRY_LIFE = 0.05;

/** Blade bands: back reaches a little further past both ends than the body and core, so it outlines the ends too. */
const BACK = capsule(at(GUARD), at(TIP), 0.6, { drift: 0.02, reach: 0.22 });
const BODY = capsule(at(GUARD), at(TIP), 0.42, { drift: 0.02, reach: 0.12 });
const CORE = capsule(at(GUARD), at(TIP), 0.15, { drift: 0.02, reach: 0.12 });
/** Middle of the blade: the gathering rings and the pulled-in motes centre here. */
const MID = at((GUARD + TIP) / 2);
const BLADE_LIFE = ANTIC + 0.42;
/** Life fractions at which each surge reaches the tip (the blade steps one band lighter). */
const SURGE_V = 10;
const SURGE_LIFE = TIP / SURGE_V;
const SURGES = [0.12, 0.45, ANTIC - SURGE_LIFE];
const BORN = 0.034;
const step = (i: number) => (SURGES[i]! + SURGE_LIFE - BORN) / BLADE_LIFE;
const RELEASE_T = (ANTIC - BORN) / BLADE_LIFE;

const sprite = (texture: 'star' | 'disc') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const carrier = (id: string, phase: 'anticipation' | 'release', to: Vec3, subs: string[]) =>
  em({
    id, phase, lifetime: CARRY_LIFE, size: 0.01, velocity: carry(to, CARRY_LIFE),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('star'),
  });
const band = (id: string, c: typeof BODY, width: number) =>
  em({
    id, sub: true, lifetime: BLADE_LIFE, size: width, velocity: c.velocity,
    sizeOverLifetime: [
      [0, 0.2], [0.03, 0.55], [0.07, 0.48], [step(0), 0.58], [step(0) + 0.03, 0.68], [step(1), 0.8],
      [step(1) + 0.03, 0.9], [RELEASE_T - 0.03, 1.05], [RELEASE_T + 0.03, 1.3], [0.84, 1], [1, 0],
    ],
    render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1 },
  });
/** A surge: runs up the blade line from the feet, hidden below the guard, and dies at the tip. */
const SURGE_STRETCH = 0.03;
/** Life fraction at which the streak's tail (length = width + speed * stretch) has cleared the guard. */
const hide = (width: number) => Math.min(0.8, (GUARD - 0.1 + width + SURGE_V * SURGE_STRETCH) / TIP);
const surge = (id: string, time: number, width: number, subs: string[] = []) =>
  em({
    id, phase: 'anticipation', lifetime: SURGE_LIFE, size: width, velocity: at(SURGE_V), bursts: [{ time, count: 1 }],
    sizeOverLifetime: [[0, 0], [hide(width) - 0.01, 0], [hide(width) + 0.06, 1], [1, 1]],
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'stretched', stretch: SURGE_STRETCH, texture: 'streak', blend: 'alpha', intensity: 1 },
  });
/** Tip flash: snaps up, holds a beat, then shrinks out over two to three frames. */
const TIP_CURVE: [number, number][] = [[0, 0.3], [0.1, 1.15], [0.3, 1], [0.65, 0.55], [1, 0]];
/** Crackle carriers: fly up the blade line fast and die at a random point between guard and tip. */
const CRACKLE_V = 20;
const CRACKLE_AT = Array.from({ length: 14 }, (_, i) => ({ time: 0.12 + i * 0.068, count: 1 + Math.floor(i / 5) }));

/** Gathering rings: thin outlined rings, nearly facing the camera, that close in on the blade middle, one per surge,
 * each later one starting bigger and hotter; at the release a ring is thrown out from the tip and breaks up. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const FACE: [[number, number], [number, number], [number, number]] = [[62, 62], [0, 0], [8, 8]];
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** One gathering ring for the whole charge: it pops in, then closes in on the blade steadily (one direction, no
 * strobing) and shrinks to nothing into the release. */
const GATHER_START = 0.2;
const GATHER_LIFE = ANTIC - GATHER_START + 0.04;
const GATHER_AT = [GATHER_START];
const gatherCurve: [number, number][] = [[0, 0.5], [0.05, 1.08], [0.1, 1], [0.4, 0.82], [0.7, 0.6], [0.9, 0.38], [1, 0]];
/** Release ring: thrown out fast, then stepping out in alpha; gone two frames after the peak. */
const burstCurve: [number, number][] = [[0, 0.3], [0.3, 0.95], [0.6, 1.1], [1, 1.15]];

/** Motes: bursts of streaks pulled in from a ball around the blade middle, more per burst as the charge builds. */
const MOTE_CURVE: [number, number][] = [[0, 0.3], [0.15, 1], [0.75, 1], [1, 0]];
const MOTE_AT = Array.from({ length: 9 }, (_, i) => ({ time: 0.06 + i * 0.105, count: 1 + Math.floor(i / 3) }));

const look = (p: Palette): Record<string, Gradient> => ({
  carrier_back: bandsAt([[0, p[2], 0]]),
  carrier_body: bandsAt([[0, p[2], 0]]),
  carrier_tip: bandsAt([[0, p[2], 0]]),
  crackle_carrier: bandsAt([[0, p[2], 0]]),
  blade_back: bandsAt([[0, p[0], 1], [RELEASE_T, p[1], 1], [0.84, p[0], 1]]),
  blade: bandsAt([[0, p[1], 1], [step(1), p[2], 1], [RELEASE_T, p[3], 1], [0.84, p[2], 1]]),
  blade_core: bandsAt([[0, p[2], 1], [step(0), p[3], 1], [RELEASE_T, p[4], 1], [0.84, p[3], 1]]),
  surge1_back: bandsAt([[0, p[1], 1]]),
  surge1: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  surge2_back: bandsAt([[0, p[1], 1]]),
  surge2: bandsAt([[0, p[4], 1]]),
  surge3_back: bandsAt([[0, p[0], 1]]),
  surge3: bandsAt([[0, p[4], 1]]),
  twinkle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  crackle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  spits: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  tip_back: bandsAt([[0, p[1], 1]]),
  tip: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]),
  tip_cross: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  spray: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  carrier_gather: bandsAt([[0, p[2], 0]]),
  gather_back: bandsAt([[0, p[0], 1], [0.6, p[1], 1]]),
  gather: bandsAt([[0, p[2], 1], [0.45, p[3], 1], [0.8, p[4], 1]]),
  burst_back: bandsAt([[0, p[1], 1], [0.45, p[0], 0.7], [0.7, p[0], 0.35], [0.85, p[0], 0.12]]),
  burst: bandsAt([[0, p[4], 1], [0.3, p[3], 0.8], [0.6, p[2], 0.4], [0.8, p[2], 0.12]]),
  mote_carrier: bandsAt([[0, p[2], 0]]),
  motes_back: bandsAt([[0, p[0], 1], [0.5, p[1], 1]]),
  motes: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;

// One order; back to front: the blade bands, the surges, crackle, the tip flash on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  carrier('carrier_back', 'anticipation', BACK.head, ['blade_back']),
  carrier('carrier_body', 'anticipation', BODY.head, ['blade', 'blade_core']),
  band('blade_back', BACK, 0.6),
  band('blade', BODY, 0.42),
  band('blade_core', CORE, 0.15),
  // Surges stay narrower than the blade body, so each runs inside the outline.
  surge('surge1_back', SURGES[0]!, 0.2),
  surge('surge1', SURGES[0]!, 0.12, ['twinkle']),
  surge('surge2_back', SURGES[1]!, 0.24),
  surge('surge2', SURGES[1]!, 0.15, ['twinkle']),
  surge('surge3_back', SURGES[2]!, 0.28),
  surge('surge3', SURGES[2]!, 0.19),
  em({
    id: 'twinkle', sub: true, lifetime: 0.16, size: 0.8, rotation: 0, maxParticles: 2,
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.9], [1, 0]], render: sprite('star'),
  }),
  // Crackle along the blade, denser as the charge builds; each star spits two sparks that fall away.
  em({
    id: 'crackle_carrier', phase: 'anticipation', lifetime: [(GUARD + 0.25) / CRACKLE_V, (TIP - 0.1) / CRACKLE_V], size: 0.01,
    speed: [1.5, 3], maxParticles: 6, velocity: at(CRACKLE_V), bursts: CRACKLE_AT,
    subEmitters: [{ trigger: 'death', emitter: 'crackle' }, { trigger: 'death', emitter: 'spits' }], render: sprite('star'),
  }),
  em({
    id: 'crackle', sub: true, lifetime: 0.16, size: [0.48, 0.62], rotation: [0, 90], maxParticles: 10,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.65, 0.9], [1, 0]], render: sprite('star'),
  }),
  em({
    id: 'spits', sub: true, lifetime: [0.22, 0.3], size: [0.08, 0.11], speed: [1.8, 3], maxParticles: 20,
    bursts: [{ time: 0, count: 2 }], gravity: 9, sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Gathering rings close in on the blade at each surge, and pulled-in motes, more and more of them.
  em({
    id: 'carrier_gather', phase: 'anticipation', lifetime: CARRY_LIFE, size: 0.01, velocity: carry(MID, CARRY_LIFE),
    maxParticles: 2, bursts: GATHER_AT.map((time) => ({ time, count: 1 })),
    subEmitters: [{ trigger: 'death', emitter: 'gather_back' }, { trigger: 'death', emitter: 'gather' }], render: sprite('star'),
  }),
  em({
    id: 'gather_back', sub: true, lifetime: GATHER_LIFE, size: 1.5, maxParticles: 2, sizeOverLifetime: gatherCurve,
    textureSheet: SOLID, rotation3d: FACE, render: flatRing(0.85, 1.05),
  }),
  em({
    id: 'gather', sub: true, lifetime: GATHER_LIFE, size: 1.5, maxParticles: 2, sizeOverLifetime: gatherCurve,
    textureSheet: SOLID, rotation3d: FACE, render: flatRing(0.9, 1.0),
  }),
  em({
    id: 'mote_carrier', phase: 'anticipation', lifetime: CARRY_LIFE, size: 0.01, velocity: carry(MID, CARRY_LIFE),
    maxParticles: 3, bursts: MOTE_AT,
    subEmitters: [{ trigger: 'death', emitter: 'motes_back' }, { trigger: 'death', emitter: 'motes' }], render: sprite('star'),
  }),
  em({
    id: 'motes_back', sub: true, lifetime: 0.3, size: [0.16, 0.2], speed: [-4.4, -3.6], maxParticles: 60,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 1.35 }, sizeOverLifetime: MOTE_CURVE,
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes', sub: true, lifetime: 0.29, size: [0.09, 0.12], speed: [-4.4, -3.6], maxParticles: 60,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 1.35 }, sizeOverLifetime: MOTE_CURVE,
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Release: the tip flashes, sparks spray off it and fall.
  carrier('carrier_tip', 'release', at(TIP), ['burst_back', 'burst', 'spray', 'tip_back', 'tip_cross', 'tip']),
  // Release ring thrown out from the tip, stepping darker and breaking to half alpha as it goes.
  em({
    id: 'burst_back', sub: true, lifetime: 0.26, size: 1.15, sizeOverLifetime: burstCurve, textureSheet: SOLID, rotation3d: FACE,
    render: flatRing(0.84, 1.06),
  }),
  em({
    id: 'burst', sub: true, lifetime: 0.26, size: 1.15, sizeOverLifetime: burstCurve, textureSheet: SOLID, rotation3d: FACE,
    render: flatRing(0.9, 1.0),
  }),
  em({
    id: 'spray', sub: true, lifetime: [0.4, 0.5], size: [0.11, 0.14], speed: [3.5, 5], maxParticles: 14,
    bursts: [{ time: 0, count: 12 }], gravity: 10, collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'tip_back', sub: true, lifetime: 0.44, size: 2.2, rotation: 0, sizeOverLifetime: TIP_CURVE, render: sprite('star'),
  }),
  em({
    id: 'tip_cross', sub: true, lifetime: 0.4, size: 1.2, rotation: 45, sizeOverLifetime: TIP_CURVE, render: sprite('star'),
  }),
  em({
    id: 'tip', sub: true, lifetime: 0.42, size: 1.55, rotation: 0, sizeOverLifetime: TIP_CURVE, render: sprite('star'),
  }),
];

export default defineEffect({
  id: 'cast/weapon_charge',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'release', start: ANTIC, end: RELEASE_END },
    { name: 'dissipation', start: RELEASE_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
