// status/airborne, toon (neutral; basic): a unit knocked up and held in the air. Loop: a flat cool-slate shadow lies on the
// ground under the unit (about a metre below the anchor) and breathes smaller and back on each beat; thin lift rings
// rise from the shadow toward the feet and shrink (sky-blue band on a deep blue band), short white-to-sky updraft
// streaks slide up past the body and a few small sparks drift up. Proc (the launch): a sky dust ring snaps out flat along the ground with cool slate puffs
// pushed out low, and a wide shadow shrinks to the loop's size as the unit leaves the ground.
// Ground layers ride unseen carriers (spec/src/bands.ts `carry`) that fire their sub emitters at the ground; the bands of
// one ring share a carrier, so they stay concentric. Small (basic tier); the effect's own sky hue over a cool slate shadow, hard bands.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const P: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
const DUST = ['#9aa6bc', '#66728a'] as const;
/** Sky ramp (the effect's own hue), dark to light, and the cool-slate ground shadow. */
const S: Palette = ['#0e3a66', '#1e7ec0', '#4cc4f0', '#a8e8ff', '#f2fcff'];
const SHADOW = '#3c4658';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const LOOP_END = 2.0;
/** One beat of the hover: the shadow breathes once per beat, two beats per loop period. */
const BEAT = 1.0;
/** The ground under the anchor (local), and where the lift rings start. */
const GROUND = -0.97;
const RING_START = -0.55;
const CARRIER_LIFE = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const flat = (texture: 'disc' | 'ring_hard' | 'puff') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** An unseen carrier that fires `subs` at `y` below the anchor. */
const carrier = (id: string, y: number, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: CARRIER_LIFE, size: 0.01, velocity: carry([0, y, 0], CARRIER_LIFE), colorOverLifetime: flatC(P[2], 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  ...o,
});

/** Shadow breath: wide on the beat's low point, narrow as the unit bobs up; same value at both ends (no seam). */
const BREATH: [number, number][] = [[0, 1], [0.45, 0.8], [1, 1]];
/** Lift ring: pops in, rises and shrinks toward the feet. */
const LIFT: [number, number][] = [[0, 0.6], [0.15, 1.08], [0.3, 1], [1, 0.45]];

// Draw order is emitter order (one order): ground shadow and dust first, then rings, streaks and sparks.
const emitters: Emitter[] = [
  // Loop: the ground shadow, one copy per beat that lives exactly one beat.
  carrier('shadow_carrier', GROUND, ['shadow'], { phase: 'loop', loop: true, rate: 1 / BEAT, bursts: [] }),
  em({
    id: 'shadow', sub: true, lifetime: BEAT, size: 0.8,
    colorOverLifetime: flatC(SHADOW, 0.5), sizeOverLifetime: BREATH, render: flat('disc'),
  }),
  // Proc: the launch shadow, wide at take-off, shrinking under the loop shadow as the unit leaves the ground.
  carrier('launch_carrier', GROUND, ['launch_shadow', 'dust_ring_back', 'dust_ring', 'dust'], { phase: 'proc' }),
  em({
    id: 'launch_shadow', sub: true, lifetime: 0.5, size: 1.3,
    colorOverLifetime: bandsAt([[0, SHADOW, 0.4], [0.5, SHADOW, 0.25], [0.8, SHADOW, 0.12]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]], render: flat('disc'),
  }),
  // Proc: the dust ring snaps out along the ground (pale band on a dark band) and fades over three frames.
  em({
    id: 'dust_ring_back', sub: true, lifetime: 0.4, size: 2.3,
    colorOverLifetime: bandsAt([[0, S[1], 1], [0.4, S[1], 0.6], [0.7, S[1], 0.3]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 0.75], [1, 1]], render: flat('ring_hard'),
  }),
  em({
    id: 'dust_ring', sub: true, lifetime: 0.4, size: 2.18,
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.12, S[3], 1], [0.4, S[2], 0.6], [0.7, S[2], 0.3]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 0.75], [1, 1]], render: flat('ring_hard'),
  }),
  // Proc: slate dust puffs pushed out low along the ground.
  em({
    id: 'dust', sub: true, lifetime: [0.45, 0.6], size: [0.22, 0.3], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    speed: [1.4, 1.9], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.35, 0], gravity: 1.2, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.85], [0.45, DUST[1], 0.65], [0.8, DUST[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Loop: lift rings rise from the shadow toward the feet, four per loop period; both bands ride one carrier.
  carrier('ring_carrier', RING_START, ['lift_ring_back', 'lift_ring'], { phase: 'loop', loop: true, rate: 2 / BEAT, maxParticles: 3, bursts: [] }),
  em({
    id: 'lift_ring_back', sub: true, lifetime: 0.55, size: 0.62, maxParticles: 3, velocity: [0, 0.75, 0],
    colorOverLifetime: bandsAt([[0, S[1], 1], [0.6, S[1], 0.65], [0.82, S[1], 0.3]]),
    sizeOverLifetime: LIFT, render: flat('ring_hard'),
  }),
  em({
    id: 'lift_ring', sub: true, lifetime: 0.55, size: 0.56, maxParticles: 3, velocity: [0, 0.75, 0],
    colorOverLifetime: bandsAt([[0, S[3], 1], [0.35, S[2], 1], [0.6, S[2], 0.65], [0.82, S[2], 0.3]]),
    sizeOverLifetime: LIFT, render: flat('ring_hard'),
  }),
  // Proc: a burst of updraft streaks with the launch.
  em({
    id: 'launch_streaks', phase: 'proc', lifetime: [0.25, 0.32], size: [0.045, 0.055], maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    speed: [0.1, 0.3], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 3.6, 0],
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.35, S[3], 1], [0.7, S[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Loop: updraft streaks slide up past the body, pale then slate, thinning out (emitted through the seam).
  em({
    id: 'streaks', phase: 'loop', loop: true, lifetime: [0.4, 0.5], size: [0.05, 0.06], maxParticles: 8, rate: 9,
    bursts: [{ time: 0, count: 4 }], speed: [0.05, 0.15], shape: { type: 'sphere', radius: 0.42 }, velocity: [0, 1.9, 0],
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.4, S[3], 1], [0.75, S[2], 0.7]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.13, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Loop: a few small sparks drift up from below the feet.
  em({
    id: 'sparks', phase: 'loop', loop: true, lifetime: [0.7, 0.9], size: [0.07, 0.09], maxParticles: 6, rate: 4,
    bursts: [{ time: 0, count: 2 }], speed: [0.1, 0.25], shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 0.8, 0], rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.4, S[3], 1], [0.75, S[2], 0.8]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.15], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'status/airborne',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
