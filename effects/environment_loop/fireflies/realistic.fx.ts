// environment_loop/fireflies, realistic (nature; idle): fireflies over a dusk meadow. A dozen insects drift in slow,
// wandering flight round the placement point, each with its own uneven rhythm: a dim yellow-green glow, a short bright
// flash, a dark gap, another flash, then gone. Each firefly is a small lantern (alpha) on a dark olive body (both read on a
// light ground) carrying a soft additive halo (a birth sub emitter in its local space, so the halo follows it and flashes with
// it). Once per loop a few fireflies answer one another in a short synchronised wave (the brightest beat). Under them
// pollen and spores drift and sink, catching the light, and a thin cool-green ground mist hangs over the grass. A faint lit haze
// (damp air glowing green round the swarm) holds steady behind them. A
// faint yellow-green light breathes with the flashes. Idle tier: small, soft, low saturation.
// Loop: steady rates whose count per loop period is a whole number, the wave bursts repeat every period, and the intro
// prewarms the swarm with fireflies at mixed ages, so frame 1 and frame 12 both show a swarm mid-dance. Numbers are
// art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** taxonomy/element.yaml nature ramp, dark to light: #0c2810 #2a6a22 #5ab83a #b4e68a #f0ffd8. Firefly light is a
 * yellow-green bioluminescence: dim glow in the ramp's mid, the flash toward its pale end with a warmer yellow. */
const DIM = '#4e801e';
const LIT = '#a6cc38';
const HOT = '#dcec48';

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.1;
/** Seconds into the loop period of the synchronised wave. */
const WAVE = 1.9;

/** One firefly's light over its life: a flash pattern of [t, level 0..1] (0 = dark, 0.3 = dim glow, 1 = flash). */
type Pattern = [t: number, level: number][];
const shade = (l: number) => (l >= 0.85 ? HOT : l >= 0.5 ? LIT : DIM);
const coreOf = (p: Pattern): Gradient => g(...p.map(([t, l]): [number, string, number] => [t, shade(l), Math.min(1, 0.35 + 0.8 * l) * (l > 0 ? 1 : 0)]));
const haloOf = (p: Pattern, k = 1): Gradient => g(...p.map(([t, l]): [number, string, number] => [t, l >= 0.5 ? LIT : DIM, k * 0.17 * l * l]));

// Flash patterns: uneven, so no two fireflies blink together unless the wave makes them.
const A: Pattern = [[0, 0], [0.1, 0.3], [0.25, 1], [0.32, 0.2], [0.58, 0.15], [0.63, 0.95], [0.7, 0.25], [1, 0]];
const B: Pattern = [[0, 0], [0.12, 0.3], [0.44, 0.35], [0.5, 1], [0.57, 0.25], [0.82, 0.8], [0.88, 0.2], [1, 0]];
const W: Pattern = [[0, 0], [0.04, 0.6], [0.09, 1], [0.16, 0.35], [0.5, 0.2], [0.58, 0.8], [0.64, 0.2], [1, 0]];

const LIFE = 3.2;

/** A firefly emitter and its halo sub emitter. */
function flies(id: string, o: Partial<Emitter> & { pattern: Pattern; life: number; haloK?: number }): Emitter[] {
  const { pattern, life, haloK, ...rest } = o;
  const halo: Emitter = {
    id: `${id}_halo`, sub: true, anchor: 'source', loop: false, maxParticles: 24, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: life, speed: 0, size: [0.32, 0.36], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: haloOf(pattern, haloK),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 },
  };
  // The insect itself: a small dark olive body round the lantern, which is what shows against a bright sky or ground.
  const bodyE: Emitter = {
    ...halo, id: `${id}_body`, size: [0.1, 0.11], colorOverLifetime: g([0, '#33401c', 0], [0.06, '#33401c', 0.9], [0.94, '#33401c', 0.9], [1, '#33401c', 0]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  };
  const fly: Emitter = {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, rate: 2.5, bursts: [],
    lifetime: life, speed: [0.05, 0.18], size: [0.085, 0.095], shape: { type: 'sphere', radius: 0.8 }, space: 'world',
    velocity: [0.06, 0.05, 0], gravity: 0.01,
    noise: { strength: 0.5, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: coreOf(pattern), subEmitters: [{ trigger: 'birth', emitter: bodyE.id }, { trigger: 'birth', emitter: halo.id }],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 2 },
    ...rest,
  };
  return [fly, bodyE, halo];
}

/** A loop layer, its intro copy and its outro copy (keeps the loop rate; what is in flight finishes after it). */
const steady = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];
const steadyFlies = (id: string, o: Parameters<typeof flies>[1]): Emitter[] => [
  ...flies(`${id}_intro`, { ...o, phase: 'intro', loop: false }),
  ...flies(id, o),
  ...flies(`${id}_outro`, { ...o, phase: 'outro', loop: false }),
];
/** Prewarm: fireflies already in mid-dance at frame 1 (born at t 0 with shorter lives, so they sit at mixed points of
 * their pattern). */
const pre = (id: string, life: number, pattern: Pattern, count: number) =>
  flies(id, { pattern, life, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count }], speed: [0.1, 0.25] });

// Spores and pollen: tiny pale motes drifting and slowly sinking, catching the light.
const spores: Emitter = {
  id: 'spores', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, rate: 5, bursts: [],
  lifetime: [4.5, 5.5], speed: [0.02, 0.08], size: [0.012, 0.02], rotation: [0, 360], shape: { type: 'sphere', radius: 1.1 },
  space: 'world', velocity: [0.08, -0.04, 0], noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.2, octaves: 2 },
  colorOverLifetime: g([0, '#c6d8a0', 0], [0.15, '#c6d8a0', 0.55], [0.8, '#8fa870', 0.45], [1, '#8fa870', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
};
const sporesPre: Emitter = { ...spores, id: 'spores_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 20 }], lifetime: [1, 2.3], colorOverLifetime: g([0, '#c6d8a0', 0.5], [0.8, '#8fa870', 0.45], [1, '#8fa870', 0]) };

// Ground mist: a thin cool-green haze lying over the grass, drifting slowly.
const mist: Emitter = {
  id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, rate: 1.5, bursts: [],
  lifetime: [5, 6], speed: 0, size: [1.0, 1.3], rotation: [0, 360], shape: { type: 'circle', radius: 1.2 }, space: 'world',
  velocity: [0.12, -0.6, 0], collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
  colorOverLifetime: g([0, '#8ea58a', 0], [0.3, '#8ea58a', 0.03], [0.7, '#7f967c', 0.025], [1, '#7f967c', 0]),
  sizeOverLifetime: [[0, 0.8], [1, 1.3]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const mistPre: Emitter = {
  ...mist, id: 'mist_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], lifetime: [1.2, 2.3], velocity: [0.12, -3, 0],
  colorOverLifetime: g([0, '#8ea58a', 0.025], [0.7, '#7f967c', 0.025], [1, '#7f967c', 0]),
};

// Lit haze: the damp air round the swarm, faintly lit green by the fireflies; two large soft quads, held steady (one
// particle per phase, handed over at the wrap, at the same place), so the swarm sits in a stable glow on any ground.
const STEP = 0.02;
const PERIOD = LOOP_END - INTRO;
const held = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false, lifetime: INTRO + STEP },
  { ...e, phase: 'loop', loop: true, lifetime: PERIOD + STEP },
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
];
const haze: Emitter = {
  id: 'haze', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: PERIOD,
  speed: 0, size: 2.3, rotation: 20, shape: { type: 'point' }, space: 'world',
  colorOverLifetime: g([0, '#2e4c18', 0.46], [1, '#2e4c18', 0.46]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -2 },
};
const hazeCore: Emitter = { ...haze, id: 'haze_core', size: 1.4, rotation: 70, colorOverLifetime: g([0, '#4a7028', 0.18], [1, '#4a7028', 0.18]) };

const emitters: Emitter[] = [
  ...held(haze),
  ...held(hazeCore),
  mistPre,
  ...steady(mist),
  sporesPre,
  ...steady(spores),
  ...pre('pre_a', 0.9, A, 3),
  ...pre('pre_b', 1.5, B, 3),
  ...pre('pre_c', 2.0, A, 3),
  ...steadyFlies('fly_a', { pattern: A, life: LIFE }),
  ...steadyFlies('fly_b', { pattern: B, life: LIFE + 0.4 }),
  // The wave: one firefly flashes, the others answer it a beat later, all near one another.
  ...flies('wave', {
    pattern: W, life: 2.4, haloK: 1.3, rate: 0, maxParticles: 12, shape: { type: 'sphere', radius: 0.55 },
    bursts: [{ time: WAVE, count: 1 }, { time: WAVE + 0.12, count: 2 }, { time: WAVE + 0.22, count: 3 }, { time: WAVE + 0.3, count: 2 }],
  }),
];

/** The swarm's faint light: a low glow, lifting with the wave; same value at both ends of the loop. */
const w = WAVE / (LOOP_END - INTRO);
const lightLoop: [number, number][] = [[0, 0.45], [0.2, 0.55], [0.35, 0.42], [w, 0.45], [w + 0.08, 0.95], [w + 0.2, 0.5], [0.8, 0.55], [1, 0.45]];

export default defineEffect({
  id: 'environment_loop/fireflies',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 7,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials: {
    // Mist: softly warped, depth-faded where it lies on the grass.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.6, scroll: [0.03, 0.01] }, { node: 'soft', distance: 0.5 }] },
  },
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: '#cfe88a', intensity: [[0, 0.45], [1, 0.45]], range: 3 },
    { id: 'swarm', anchor: 'source', phase: 'loop', color: '#cfe88a', intensity: lightLoop, range: 3 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: '#cfe88a', intensity: [[0, 0.45], [1, 0.45]], range: 3 },
  ],
});
