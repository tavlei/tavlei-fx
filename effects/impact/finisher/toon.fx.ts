// impact/finisher, toon: an oversized combo-ender (damage intensity), bigger and heavier than impact/critical. A big
// banded star with a dark outline pops past full size and HOLDS for two frames over a near-white core (the held flash
// frame), then collapses. A fat first ring snaps out under it and a second, wider ring follows a beat later (the double
// ring). Long radial streaks shoot out in the first frames and are gone before the second ring. Heavy sparks fall and
// skip; fire throws rising embers and dark lobed smoke, physical throws dark chunks and dust. Hit-stop and shake.
// Light-background read: star, core and rings are alpha-blended with a dark outline band behind them; streaks end in the
// saturated mid band; the only additive layer is a small low glow. Smoke is alpha, flat-banded, lower value and
// saturation than the primary. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
/** Smoke pair per element: the ramp's hue pulled down in value and saturation (outros quieter than the primary). */
const SMOKE: Record<string, readonly [string, string]> = {
  fire: ['#6a3a2e', '#3c2420'],
  physical: ['#7a6a5c', '#4a4038'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const alpha = (texture: Emitter['render']['texture'], extra: Partial<Emitter['render']> = {}): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, ...extra });

/** Held flash: pop past full size by frame 1, hold through frame 2, collapse by frame 4. */
const HELD: [number, number][] = [[0, 0.55], [0.1, 1.12], [0.5, 1.06], [0.72, 0.7], [1, 0]];
/** Ring growth: fast out, slow settle. */
const RING: [number, number][] = [[0, 0.25], [0.3, 0.9], [1, 1.12]];

const build = (el: 'fire' | 'physical'): Emitter[] => {
  const p = el === 'fire' ? FIRE : PHYSICAL;
  const [s1, s2] = SMOKE[el]!;
  const fire = el === 'fire';
  return [
    // Smoke: dark lobed puffs that roll out after the flash and outlive everything (alpha, flat bands).
    em({
      id: 'smoke', phase: 'dissipation', lifetime: [0.42, 0.55], size: [0.6, 0.8], maxParticles: 10,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.35 }, space: 'world', speed: [0.6, 1.1],
      velocity: [0, 0.5, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, s1, 0.85], [0.45, s2, 0.7], [0.8, s2, 0.35]]),
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
      render: alpha('puff'),
    }),
    // Second ring: wider, launched a beat after the first, thinner-looking at its size; dies last of the rings.
    em({
      id: 'ring2_back', phase: 'impact', lifetime: 0.34, size: 2.5, bursts: [{ time: 0.07, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.5, p[0], 0.7], [0.8, p[0], 0.35]]),
      sizeOverLifetime: RING, render: alpha('ring_hard'),
    }),
    em({
      id: 'ring2', phase: 'impact', lifetime: 0.32, size: 2.38, bursts: [{ time: 0.07, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 0.8]]),
      sizeOverLifetime: RING, render: alpha('ring_hard'),
    }),
    // First ring: fat, snaps out right under the flash.
    em({
      id: 'ring1_back', phase: 'impact', lifetime: 0.24, size: 1.72, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.55, p[0], 0.75], [0.8, p[0], 0.35]]),
      sizeOverLifetime: RING, render: alpha('ring_hard'),
    }),
    em({
      id: 'ring1', phase: 'impact', lifetime: 0.22, size: 1.55, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: RING, render: alpha('ring_hard'),
    }),
    // Debris, one emitter per element (the other element draws it at a = 0): fire = embers that rise and wink out.
    em({
      id: 'embers', phase: 'impact', lifetime: [0.4, 0.55], size: [0.07, 0.11], maxParticles: 10,
      speed: [1.6, 2.6], bursts: [{ time: 0.03, count: 8 }], shape: { type: 'sphere', radius: 0.2 },
      space: 'world', velocity: [0, 1.4, 0], gravity: -1,
      colorOverLifetime: fire ? bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]) : bandsAt([[0, p[1], 0]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
      render: alpha('disc'),
    }),
    // Physical = dark chunks thrown out, tumbling and falling.
    em({
      id: 'chunks', phase: 'impact', lifetime: [0.4, 0.55], size: [0.12, 0.18], maxParticles: 10,
      speed: [2.4, 3.4], bursts: [{ time: 0.03, count: 7 }], shape: { type: 'sphere', radius: 0.2 },
      space: 'world', velocity: [0, 2.2, 0], gravity: 9, rotation3d: [[0, 180], [0, 180], [0, 180]],
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0 },
      colorOverLifetime: fire ? bandsAt([[0, p[1], 0]]) : bandsAt([[0, p[2], 1], [0.45, p[1], 1], [0.8, p[1], 0.7]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0.3]],
      render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Long radial streaks: comic speed lines, much longer than impact/critical's, gone before the second ring.
    em({
      id: 'streaks', phase: 'impact', lifetime: [0.13, 0.16], size: [0.26, 0.32], speed: [9, 10.5], maxParticles: 24,
      bursts: [{ time: 0, count: 22 }], shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 2.6, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
      render: { mode: 'stretched', stretch: 0.085, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // Heavy sparks: hard needles thrown out and up, falling and skipping off the ground.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.28, 0.42], size: [0.06, 0.09], speed: [4, 6.5], maxParticles: 20,
      bursts: [{ time: 0.02, count: 14 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 3, 0],
      gravity: 12, collision: { plane: 'ground', bounce: 0.45, dampen: 0.4, lifetimeLoss: 0.3 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Low glow inside the hitbox: additive, one beat, never bigger than the flash.
    em({
      id: 'glow', phase: 'impact', lifetime: 0.16, size: 2,
      colorOverLifetime: [{ t: 0, color: p[3], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
    }),
    // Held flash frame: a big upright four-point star with a smaller diagonal one over it (an eight-point burst), each over a dark
    // outline star; they hold full size for two frames, then collapse.
    em({
      id: 'flash_back', phase: 'impact', lifetime: 0.2, size: 2.5,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[1], 0.85]]),
      sizeOverLifetime: HELD, render: alpha('star'),
    }),
    em({
      id: 'cross_back', phase: 'impact', lifetime: 0.18, size: 2.2, rotation: 45,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[1], 0.85]]),
      sizeOverLifetime: HELD, render: alpha('star'),
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.2, size: 2.2,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
      sizeOverLifetime: HELD, render: alpha('star', { order: 1 }),
    }),
    em({
      id: 'cross', phase: 'impact', lifetime: 0.18, size: 1.85, rotation: 45,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.75, p[2], 1]]),
      sizeOverLifetime: HELD, render: alpha('star', { order: 2 }),
    }),
    // Hot core: white only on the held flash frames, then near white, gone with the flash.
    em({
      id: 'core', phase: 'impact', lifetime: 0.17, size: 0.7,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1], [0.75, p[3], 1]]),
      sizeOverLifetime: HELD, render: alpha('disc', { order: 2 }),
    }),
  ];
};

const grads = (el: 'fire' | 'physical') =>
  Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/finisher',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'dissipation', start: 0.14, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads('fire') }, physical: { gradients: grads('physical') } },
  emitters: build('fire'),
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 26, seconds: 0.16 }], hitstop: { seconds: 0.09 } },
});
