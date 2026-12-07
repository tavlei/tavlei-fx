// status/berserk, toon, fire: a rage buff on a unit, built as an aura around an empty body volume (the character's
// slot stays clear). Loop: short flame tongues ring the feet, side tongues lick up the hips and shoulders and lean out,
// and a crown flickers over the head; each tongue is a red/orange body in a thin dark-red outline with a yellow inner
// band and a cream base (the brightest value). A low red glow, and angry star sparks jitter off the sides.
// Proc (the rage starts or is re-applied): the roar. A 2-frame cream flash, a fat red ring with a dark backing snaps
// out at the feet, red streaks fly outward and lobed dust puffs kick up. Outro: the tongues shrink down over several
// frames, last small licks at the feet, and a few dark puffs rise. Basic tier: small, low saturation. Numbers are art,
// tuned by eye on the factory renders; none is a target.
//
// Tongue roots are placed by hidden carriers (spec/src/bands.ts `carry`) that fly from the body centre to a root and
// fire one tongue per band there on death (one carrier and band set per root). Feet layers of the roar drop to the ground (fast downward drift, ground
// collision without bounce), hidden (size 0) until they land: the rig plays a status at the body centre.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const DUST = ['#a08672', '#6e5646'] as const;
const SMOKE = ['#5e4c58', '#43343e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;
/** Carrier flight time (s). */
const SEED_S = 0.06;
/** Per-root rate factors, so neighbouring tongues fire out of step. */
const JIT = [1, 1.27, 0.83, 1.13, 0.91, 1.21];

/** Drop to the ground: ~1 m in the first ~0.07 s, then stop flat on it. */
const toFeet = { velocity: [0, -14, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** A tongue group: roots (local, waist y = 0, feet y = -0.92), rise velocity, size and life. */
type Group = { id: string; roots: Vec3[]; rate: number; vel: Vec3; size: number; life: number };
const GROUPS: Group[] = [
  // Feet ring: short tongues around the feet (XZ circle), rising to the knees.
  {
    id: 'feet', rate: 7, vel: [0, 0.9, 0], size: 0.2, life: 0.34,
    roots: [0, 60, 120, 180, 240, 300].map((d): Vec3 => [0.42 * Math.cos((d * Math.PI) / 180), -0.86, 0.3 * Math.sin((d * Math.PI) / 180)]),
  },
  // Sides: hips and shoulders, tongues lean out and up, framing the body.
  { id: 'left', rate: 8, vel: [-0.35, 1.1, 0], size: 0.22, life: 0.36, roots: [[-0.36, -0.42, -0.08], [-0.4, 0.05, -0.08], [-0.34, 0.42, -0.08]] },
  { id: 'right', rate: 8, vel: [0.35, 1.1, 0], size: 0.22, life: 0.36, roots: [[0.36, -0.42, -0.08], [0.4, 0.05, -0.08], [0.34, 0.42, -0.08]] },
  // Crown over the head.
  { id: 'crown', rate: 9, vel: [0, 1.2, 0], size: 0.24, life: 0.36, roots: [[0.02, 0.72, -0.08], [-0.16, 0.63, -0.08]] },
];

/** Tongue size: pop past full in the first frames, hold, taper to a point. */
const TONGUE: Curve = [[0, 0.5], [0.12, 1.15], [0.3, 1], [1, 0.1]];
/** Bands, outside in: [suffix, size scale, look]. Outline is a thin shell (1.15x), the cream base the brightest. */
const BANDS = (p: Palette): [string, number, Gradient][] => [
  ['ink', 1.15, bandsAt([[0, p[0], 0.95]])],
  ['body', 1, bandsAt([[0, p[2], 1], [0.5, p[1], 1]])],
  ['hot', 0.46, bandsAt([[0, p[4], 1], [0.22, p[3], 1], [0.55, p[2], 1]])],
];

/** One group: hidden carriers (one per root) and one sub emitter per band. `scale` and `phase` for the outro copy. */
function tongues(p: Palette, g: Group, phase: 'loop' | 'outro', scale: number, rate: number, life: number): Emitter[] {
  const tag = `${g.id}_${phase}`;
  return g.roots.flatMap((at, i) => {
    const subs = BANDS(p).map(([b, k, look]) => em({
      id: `${b}${i}_${tag}`, sub: true, lifetime: life * (b === 'hot' ? 0.8 : 1), size: g.size * k * scale,
      maxParticles: 8, bursts: [{ time: 0, count: 1 }], velocity: g.vel, gravity: -2.5,
      sizeOverLifetime: TONGUE, colorOverLifetime: look,
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1 },
    }));
    const carrier = em({
      id: `c${i}_${tag}`, phase, loop: true, lifetime: SEED_S, size: 0.01, rate: rate * JIT[i % JIT.length]!, maxParticles: 4,
      bursts: phase === 'outro' ? [{ time: 0, count: 1 }] : [], velocity: carry(at, SEED_S),
      subEmitters: subs.map((s) => ({ trigger: 'death' as const, emitter: s.id })),
      colorOverLifetime: [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    });
    return [carrier, ...subs];
  });
}

const build = (p: Palette): Emitter[] => [
  // Low red glow on the body: the only soft layer, small and dim.
  em({
    id: 'glow', phase: 'loop', loop: true, lifetime: 0.5, size: [1.2, 1.3], rate: 7, maxParticles: 6, space: 'local',
    bursts: [{ time: 0, count: 3 }],
    colorOverLifetime: [
      { t: 0, color: p[1], a: 0 }, { t: 0.3, color: p[1], a: 0.08 }, { t: 0.7, color: p[1], a: 0.08 }, { t: 1, color: p[1], a: 0 },
    ],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Loop tongues; outro tongues are smaller and shrink in steps as the rage burns down.
  ...GROUPS.flatMap((g) => tongues(p, g, 'loop', 1, g.rate, g.life)),
  ...GROUPS.filter((g) => g.id !== 'crown').flatMap((g) => tongues(p, g, 'outro', 0.7, g.rate * 0.6, g.life * 0.9)),
  // Angry sparks: stars pop off the sides, jitter hard and snap out.
  em({
    id: 'sparks', phase: 'loop', loop: true, lifetime: [0.3, 0.4], size: [0.1, 0.13], speed: [1.4, 2], rate: 9, maxParticles: 8,
    shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.8, 0], rotation: [0, 360],
    noise: { strength: 1.2, frequency: 3, scrollSpeed: 2, octaves: 1 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.3], [0.35, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Proc (roar): dust puffs kick up at the feet.
  em({
    id: 'dust', phase: 'proc', lifetime: [0.5, 0.6], size: [0.32, 0.4], speed: [1.4, 2], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.05, count: 7 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, -3.2, 0], gravity: 3,
    collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, DUST[0], 1], [0.5, DUST[1], 0.9], [0.8, DUST[1], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Proc: a fat ring snaps out at the feet over a dark backing ring, overshoots and fades in steps.
  em({
    id: 'roar_ring_back', phase: 'proc', lifetime: 0.45, size: 2.7, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.45, p[0], 0.8], [0.7, p[0], 0.4]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'roar_ring', phase: 'proc', lifetime: 0.45, size: 2.5, maxParticles: 1, bursts: [{ time: 0, count: 1 }], ...toFeet,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 0.7]]),
    sizeOverLifetime: [[0, 0], [0.15, 0.3], [0.45, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Proc: red streaks burst outward from the body.
  em({
    id: 'roar_streaks', phase: 'proc', lifetime: [0.2, 0.26], size: [0.16, 0.2], speed: [4.5, 6], maxParticles: 12,
    bursts: [{ time: 0.02, count: 10 }], shape: { type: 'sphere', radius: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Proc: the roar flash, the brightest frame of the effect; gone in 2 frames.
  em({
    id: 'roar_flash', phase: 'proc', lifetime: 0.12, size: 1.3, maxParticles: 1, bursts: [{ time: 0, count: 1 }], space: 'local',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.8]]),
    sizeOverLifetime: [[0, 0.6], [0.4, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Outro: a few dark lobed puffs rise as the tongues die down.
  em({
    id: 'outro_smoke', phase: 'outro', lifetime: [0.6, 0.7], size: [0.26, 0.32], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.1, count: 3 }, { time: 0.22, count: 2 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.1, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.55]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/berserk',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(F) } },
  emitters: build(F),
});
