// celebration/sparkler, toon (fire; damage tier): a hand sparkler, burning. A thin wire stick leans up to the right; its
// top is the grey sparkler coating, and the burning tip sits on it. The tip is a spitting core in three flat bands (a
// dark red outline band under an amber band under a cream heart, the brightest value), a stream of hard discs whose
// sizes jump so it flickers and pops. From it bright short-lived sparks shoot out on every side (tapered streaks: cream
// head, amber, orange), and each spark forks at its end into a few tiny orange streaks (the sparkler's branching);
// four-point stars twinkle round the core, a few hot drops fall off and a thin grey smoke rises. A faint warm halo is
// the only soft layer. Seamless loop: one loop phase; the stick and the halo live one period and are reborn identical,
// everything else is a steady stream of short lives. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Stick: dark rim and pale wire; the coating near the tip; smoke. */
const STICK = { rim: '#2a1e22', wire: '#a59a9c', coat: '#5e5056', coatRim: '#24181c' } as const;
const SMOKE = ['#9a8c90', '#6e6268'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const P = 1.6; // loop period
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const CREEP = 0.001; // stretched quads: a very slow drift only sets the axis (length = size + speed * stretch)
/** The stick leans from the hand (down left) up to the burning tip at the source. */
const LEAN: [number, number] = [0.3, 0.95];
const LEAN_N = Math.hypot(...LEAN);
const AXIS: [number, number, number] = [(LEAN[0] / LEAN_N) * CREEP, (LEAN[1] / LEAN_N) * CREEP, 0];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});

/** A band of the stick: head at the tip, reaching `len` back down to the hand. */
const stick = (id: string, color: string, w: number, len: number, order?: number): Emitter => em({
  id, lifetime: P + 0.02, size: w, velocity: AXIS, colorOverLifetime: bandsAt([[0, color, 1]]),
  render: { mode: 'stretched', stretch: (len - w) / CREEP, texture: SOLID, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) },
});

/** The core flickers: every disc pops in big and shrinks over its short life, sizes jump between discs. */
const SPIT: Curve = [[0, 1.25], [0.3, 1], [0.7, 0.85], [1, 0.6]];
const core = (id: string, color: string, size: [number, number], order: number): Emitter => em({
  id, lifetime: [0.08, 0.12], size, rate: 40, maxParticles: 8, bursts: [{ time: 0, count: 2 }],
  shape: { type: 'sphere', radius: 0.015 }, colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: SPIT,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // Faint warm halo round the tip, one particle per period (the only soft layer, low alpha).
  em({
    id: 'halo', lifetime: P + 0.02, size: 1.5, colorOverLifetime: bandsAt([[0, F[3], 0.035]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Smoke: thin grey puffs rise off the tip and thin out (alpha, flat bands).
  em({
    id: 'smoke', lifetime: [0.9, 1.1], size: [0.15, 0.2], rate: 3, maxParticles: 10, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.04 }, speed: [0.02, 0.08], velocity: [0.05, 0.55, 0], rotation: [0, 360],
    noise: { strength: 0.15, frequency: 1.0, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.55], [0.4, SMOKE[1], 0.38], [0.7, SMOKE[1], 0.18]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // The stick: bare wire (dark rim, pale core) down to the hand; the grey coating on its upper part.
  stick('wire_rim', STICK.rim, 0.06, 1.05),
  stick('wire', STICK.wire, 0.028, 1.05),
  stick('coat_rim', STICK.coatRim, 0.115, 0.5),
  stick('coat', STICK.coat, 0.08, 0.48),
  // Hot drops fall off the tip.
  em({
    id: 'drops', lifetime: [0.45, 0.6], size: [0.05, 0.07], rate: 7, maxParticles: 8, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.03 }, speed: [0.4, 1.0], velocity: [0, 0.4, 0], gravity: 6,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.35, F[2], 1], [0.7, F[1], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [0.8, 0.8], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Sparks: bright tapered streaks shooting out on every side; each forks at its end.
  em({
    id: 'sparks', lifetime: [0.14, 0.24], size: [0.12, 0.17], rate: 150, maxParticles: 50, bursts: [{ time: 0, count: 24 }],
    shape: { type: 'sphere', radius: 0.05 }, speed: [3.6, 6.0], gravity: 1.5,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.3, F[3], 1], [0.65, F[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.15], [0.8, 0.9], [1, 0.3]],
    subEmitters: [{ trigger: 'death', emitter: 'fork' }],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Seam cover: the loop restarts with every spark at the core, so a second burst starts already spread out (spawned
  // inside a bigger sphere) to make the first frames as full as the rest. Short lives, so it is gone in a few frames.
  em({
    id: 'sparks_seam', lifetime: [0.1, 0.2], size: [0.12, 0.17], rate: 0, maxParticles: 40, bursts: [{ time: 0, count: 34 }],
    shape: { type: 'sphere', radius: 0.7 }, speed: [3.0, 5.0], gravity: 1.5,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.4, F[2], 1], [0.75, F[1], 1]]),
    sizeOverLifetime: [[0, 1.0], [0.5, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fork', sub: true, phase: undefined, loop: false, lifetime: [0.08, 0.13], size: [0.05, 0.07], maxParticles: 160,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.01 }, speed: [1.2, 2.2], gravity: 2,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.4, F[2], 1], [0.75, F[1], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.6, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Stars twinkle round the core: pop in, shrink away.
  em({
    id: 'stars', lifetime: [0.12, 0.18], size: [0.16, 0.24], rate: 14, maxParticles: 6, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.4 }, rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.45, F[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1.2], [0.5, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The spitting core: dark red outline band, amber band, cream heart.
  // Spitting rays: six-ray bursts at random turns behind the core, jumping in size.
  em({
    id: 'rays', lifetime: [0.06, 0.1], size: [0.55, 0.75], rate: 30, maxParticles: 6, bursts: [{ time: 0, count: 2 }],
    rotation: [0, 60], colorOverLifetime: bandsAt([[0, F[2], 1]]), sizeOverLifetime: SPIT,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  core('core_ol', F[1], [0.28, 0.33], 3),
  core('core_mid', F[3], [0.21, 0.25], 4),
  core('core', F[4], [0.12, 0.15], 5),
];

/** Light flicker over the loop (0..1): uneven beats, the same value at both ends. */
const flicker: [number, number][] = [[0, 1.4], [0.12, 1.1], [0.25, 1.5], [0.4, 1.2], [0.55, 1.45], [0.7, 1.05], [0.85, 1.35], [1, 1.4]];

export default defineEffect({
  id: 'celebration/sparkler',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters: emitters.map((e) => (e.sub ? (({ phase: _p, ...rest }) => rest)(e) as Emitter : e)),
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 2 }],
});
