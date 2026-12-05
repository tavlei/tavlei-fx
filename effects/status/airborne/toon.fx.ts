// status/airborne, toon (neutral; basic): a unit knocked up and held in the air. Loop: a flat cool-slate shadow lies on the
// ground under the unit (about a metre below the anchor) and breathes smaller and back on each beat; thin lift rings
// rise from the shadow toward the feet and shrink (sky-blue band on a deep blue band), short white-to-sky updraft
// streaks (outlined) slide up past the body inside a sky-blue wind funnel cut into upright strands, and a few small
// sparks drift up. Proc (the launch): a sky dust ring snaps out flat along the ground with cool slate puffs
// pushed out low, and a wide shadow shrinks to the loop's size as the unit leaves the ground.
// Ground layers ride unseen carriers (spec/src/bands.ts `carry`) that fire their sub emitters at the ground; the bands of
// one ring share a carrier, so they stay concentric. Small (basic tier); the effect's own sky hue over a cool slate shadow, hard bands.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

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

/** Updraft streak bands: one stroke `STREAK_LEN` long; both bands share the head (same reach), so the outline shows on
 * every side (stretched length = size + speed * stretch, spec/src/bands.ts `capsule`). */
const STREAK_V = 1.9;
const STREAK_LEN = 0.3;
const STREAK_REACH = 0.04;
const STREAK_BACK = 0.085;
const STREAK_CORE = 0.045;
const stretchFor = (w: number) => (STREAK_LEN + 2 * STREAK_REACH - w) / STREAK_V;

/** Noise scroll along the strands (uv per second): the noise tiles every 1 uv, so 0.5 moves it exactly one tile per
 * 2 s loop period and the loop has no seam; the strands rise. */
const SCROLL = 0.5;
/** Wind funnel: a tapered cone from the shadow up round the unit, cut by noise into upright wind strands. One noise field;
 * a lower threshold is a wider strand: a dark blue outline band round a sky band round a near-white core. */
const CUTS = { outline: 0.55, fill: 0.61, core: 0.77 } as const;
type Band = keyof typeof CUTS;
const materials: Record<string, MaterialStack> = Object.fromEntries(
  (Object.keys(CUTS) as Band[]).map((b) => [`funnel_${b}`, { nodes: [
    { node: 'distortion', strength: 0.06, scale: 1.5, scroll: [0, 0] },
    { node: 'noise', scale: 5, scroll: [0, SCROLL], octaves: 1, seed: 7 },
    { node: 'dissolve', from: CUTS[b], to: CUTS[b], edge: 0, edgeColor: '#000000' },
  ] }]),
);
/** One thin middle row of the `disc` mask, held: opaque round the cone, noise cells tall and narrow (upright strands). */
const STRIP = { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 };
/** The cone is turned upside down (rotation3d 180): wide round the unit at the anchor, narrowing down to the shadow. */
const funnel = (id: string, b: Band, grow: number, color: string, a: number): Emitter => em({
  id, phase: 'loop', loop: true, rate: 20, lifetime: 0.1, size: 1, maxParticles: 4, space: 'local', textureSheet: STRIP,
  rotation3d: [180, 0, 0], colorOverLifetime: flatC(color, a),
  render: { mode: 'mesh', texture: 'disc', blend: 'alpha', intensity: 1, material: `funnel_${b}`, cull: 'none',
    mesh: { procedural: 'cone', radiusBottom: 0.42 + grow, radiusTop: 0.16 + grow, height: 0.9, segments: 32 } },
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
  // Loop: the wind funnel, held identical copies (20 per second, each 0.1 s): no seam.
  funnel('funnel_outline', 'outline', 0.012, S[0], 0.8),
  funnel('funnel', 'fill', 0.006, S[2], 0.8),
  funnel('funnel_core', 'core', 0, S[4], 0.9),
  // Proc: the launch shadow, wide at take-off, shrinking under the loop shadow as the unit leaves the ground.
  carrier('launch_carrier', GROUND, ['launch_shadow', 'dust_ring_back', 'dust_ring', 'dust'], { phase: 'proc' }),
  em({
    id: 'launch_shadow', sub: true, lifetime: 0.65, size: 1.3,
    colorOverLifetime: bandsAt([[0, SHADOW, 0.4], [0.5, SHADOW, 0.25], [0.8, SHADOW, 0.12]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]], render: flat('disc'),
  }),
  // Proc: the dust ring snaps out along the ground (pale band on a dark band) and fades in steps over about four frames.
  em({
    id: 'dust_ring_back', sub: true, lifetime: 0.62, size: 2.3,
    colorOverLifetime: bandsAt([[0, S[1], 1], [0.3, S[1], 0.75], [0.55, S[1], 0.5], [0.8, S[1], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [0.2, 0.7], [1, 1.05]], render: flat('ring_hard'),
  }),
  em({
    id: 'dust_ring', sub: true, lifetime: 0.62, size: 2.18,
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.15, S[3], 1], [0.45, S[2], 0.7], [0.75, S[2], 0.35]]),
    sizeOverLifetime: [[0, 0.2], [0.2, 0.7], [1, 1.05]], render: flat('ring_hard'),
  }),
  // Proc: slate dust puffs pushed out low along the ground.
  em({
    id: 'dust', sub: true, lifetime: [0.7, 0.85], size: [0.22, 0.3], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    speed: [1.0, 1.4], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.25, 0], gravity: 0.4, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST[0], 0.85], [0.35, DUST[1], 0.65], [0.6, DUST[1], 0.4], [0.8, DUST[1], 0.2]]),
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
  // Loop: updraft streaks slide up past the body. An unseen seed particle fires two streak bands at its birth point with
  // fixed speed, size and life (a deep blue outline under a white-to-sky core), so the bands stay one stroke.
  em({
    id: 'streak_seeds', phase: 'loop', loop: true, lifetime: 0.1, size: 0.01, maxParticles: 4, rate: 9,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.42 },
    subEmitters: [{ trigger: 'birth', emitter: 'streaks_back' }, { trigger: 'birth', emitter: 'streaks' }],
    colorOverLifetime: flatC(S[2], 0), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'streaks_back', sub: true, lifetime: 0.45, size: STREAK_BACK, maxParticles: 8, velocity: [0, STREAK_V, 0],
    colorOverLifetime: bandsAt([[0, S[1], 1], [0.55, S[1], 0.8], [0.8, S[1], 0.4]]),
    render: { mode: 'stretched', stretch: stretchFor(STREAK_BACK), texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'streaks', sub: true, lifetime: 0.45, size: STREAK_CORE, maxParticles: 8, velocity: [0, STREAK_V, 0],
    colorOverLifetime: bandsAt([[0, S[4], 1], [0.35, S[3], 1], [0.55, S[2], 0.8], [0.8, S[2], 0.4]]),
    render: { mode: 'stretched', stretch: stretchFor(STREAK_CORE), texture: 'disc', blend: 'alpha', intensity: 1 },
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
  materials,
  emitters,
  rigView: 'elevated',
});
