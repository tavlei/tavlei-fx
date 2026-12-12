// environment_loop/fireflies, realistic (nature; idle): fireflies over a dusk meadow. Fourteen insects drift in slow flight
// round the placement point, each with its own rhythm: a dim yellow-green glow, a short bright flash, a dark gap,
// another flash, then gone. Each firefly is a small hot lantern (alpha) on a dark olive body (reads on a light ground)
// with a soft amber-green glow round it. The flashes are staggered, then once per loop six fireflies flash together
// (the synchronised peak) and the meadow goes quiet for a beat. Faint pollen drifts
// under them. A faint yellow-green light breathes with the flashes. Idle tier: small, soft, low saturation.
// Loop: every firefly is scripted, not random. A hidden seed particle carries it to its own start point, and its flight
// (a fixed drift plus a little lift or sink) and flash times are fixed, so each loop period replays the same swarm.
// The intro and outro replay the neighbouring periods' fireflies at the right age, so frame 1 and frame 12 both show
// the swarm mid-dance. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** taxonomy/element.yaml nature ramp, dark to light: #0c2810 #2a6a22 #5ab83a #b4e68a #f0ffd8. Firefly light is a
 * yellow-green bioluminescence: dim glow in the ramp's mid, the flash toward its pale end with a warmer yellow. */
const DIM = '#5a8a22';
const LIT = '#c3d84a';
const HOT = '#fff8a0';
const BODY = '#2c3818';

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.1;
const PERIOD = LOOP_END - INTRO;
const OUTRO = END - LOOP_END;
/** Loop time (s) of the synchronised flash. */
const SYNC = 2.26;

/** Seconds the hidden seed flies to carry a firefly to its start point. */
const SEED_S = 0.1;
// Centre triggers between 60 Hz simulation ticks so rounding at a wrap cannot shift a flash by a step.
const trigger = (seconds: number) => (Math.floor(seconds * 60 + 1e-6) + .5) / 60;

/** One scripted firefly: seed time in the loop, start offset from the placement point, drift (m/s), gravity (m/s²,
 * + sinks), flash times (loop time; may run past the period end). Life ends 0.4 s after its last flash. */
type Fly = { t: number; at: Vec3; v: Vec3; grav: number; flashes: number[] };
const FLIES: Fly[] = [
  { t: 0.05, at: [-0.85, -0.6, 0.2], v: [0.1, 0.06, 0], grav: -0.02, flashes: [0.99, SYNC] },
  { t: 0.4, at: [0.55, -0.15, -0.3], v: [-0.06, 0.05, 0.03], grav: 0.03, flashes: [1.41, SYNC] },
  { t: 0.75, at: [-0.2, 0.2, 0.35], v: [0.08, -0.03, 0], grav: 0.01, flashes: [1.84, SYNC] },
  { t: 1.3, at: [0.95, -0.75, 0.1], v: [-0.12, 0.08, 0], grav: 0.02, flashes: [SYNC, 3.54] },
  { t: 1.7, at: [-0.5, -0.35, -0.45], v: [0.05, 0.1, 0.04], grav: 0.04, flashes: [SYNC, 4.14] },
  { t: 2.4, at: [0.25, -0.85, 0.3], v: [0.07, 0.12, -0.02], grav: 0.03, flashes: [3.11, 4.99] },
  { t: 2.9, at: [-1.0, -0.1, 0], v: [0.12, -0.02, 0.02], grav: -0.01, flashes: [3.96, 5.41] },
  { t: 3.3, at: [0.7, 0.1, 0.25], v: [-0.08, -0.06, 0], grav: 0.01, flashes: [4.56, 5.84] },
  { t: 3.7, at: [0.05, -0.55, -0.2], v: [-0.1, 0.07, 0.03], grav: 0.02, flashes: [4.56, SYNC + PERIOD] },
  { t: 3.9, at: [-0.45, 0.0, 0.15], v: [0.06, 0.04, -0.03], grav: 0, flashes: [4.99, 5.84] },
  { t: 0.15, at: [0.15, 0.2, -0.4], v: [0.04, -0.05, 0.05], grav: 0.01, flashes: [0.99, 1.41] },
  { t: 1.0, at: [0.4, -0.35, 0.45], v: [-0.05, 0.04, -0.02], grav: 0.01, flashes: [1.84, 3.11] },
  { t: 1.9, at: [-0.7, -0.8, -0.1], v: [0.09, 0.09, 0], grav: 0.03, flashes: [3.54, 4.56] },
  { t: 2.1, at: [1.05, -0.25, -0.2], v: [-0.1, -0.03, 0.02], grav: 0, flashes: [3.11, 4.99] },
];
const lifeOf = (f: Fly) => f.flashes[f.flashes.length - 1]! - (f.t + SEED_S) + 0.4;

/** A firefly's light level 0..1 by age: fade in to a dim glow, each flash a fast rise and a quick fall, the last flash
 * fading out to its death. At most 8 keys (Unity). */
function levelKeys(f: Fly): [age: number, l: number][] {
  const born = f.t + SEED_S;
  const L = lifeOf(f);
  const k: [number, number][] = [[0, 0], [0.3, 0.2]];
  f.flashes.forEach((at, i) => {
    const a = at - born;
    const last = i === f.flashes.length - 1;
    k.push([a - 0.15, i === 0 ? 0.2 : 0.1], [a, 1]);
    if (!last) k.push([a + 0.3, 0.1]);
  });
  k.push([L, 0]);
  // A flash close to the fade-in or to the previous flash drops the key that would step back in time.
  return k.filter(([age], i) => i === 0 || age > k[i - 1]![0] + 0.01);
}
/** Linear sample of keys at age `a`. */
const sample = (k: [number, number][], a: number): number => {
  for (let i = 1; i < k.length; i++) {
    const [a0, l0] = k[i - 1]!, [a1, l1] = k[i]!;
    if (a <= a1) return a1 === a0 ? l1 : l0 + ((a - a0) / (a1 - a0)) * (l1 - l0);
  }
  return k[k.length - 1]![1];
};
/** The keys from age `from` to the end, as 0..1 life fractions of the remaining life. */
function clip(k: [number, number][], from: number): [t: number, l: number][] {
  const L = k[k.length - 1]![0];
  const span = L - from;
  const out: [number, number][] = [[0, sample(k, from)]];
  for (const [a, l] of k) if (a > from + 1e-4) out.push([(a - from) / span, l]);
  return out;
}

const shade = (l: number) => (l >= 0.8 ? HOT : l >= 0.45 ? LIT : DIM);
const coreGrad = (p: [number, number][]): Gradient => g(...p.map(([t, l]): [number, string, number] => [t, shade(l), l <= 0 ? 0 : Math.min(1, 0.4 + 0.9 * l)]));
/** The glow's light holds no blue, so it tints a pale sky as far out as it brightens a dark one. */
const haloGrad = (p: [number, number][]): Gradient => g(...p.map(([t, l]): [number, string, number] => [t, l >= 0.8 ? '#d6ee14' : l >= 0.45 ? '#a6c80c' : '#5a8a06', 0.44 * l * l]));
const bodyGrad = (L: number, from: number): Gradient =>
  g(...clip([[0, 0], [0.25, 0.95], [L - 0.25, 0.95], [L, 0]], from).map(([t, a]): [number, string, number] => [t, BODY, a]));

/**
 * A firefly started in a phase: the hidden seed (bursts once at `seedAt` phase time, flies to the start point and dies)
 * and the firefly's three death sub emitters (body, glow, lantern), which drift together. `age` > 0 starts the firefly
 * part-way through its life (the intro replaying the previous period).
 */
function fly(id: string, f: Fly, phase: PhaseName, loop: boolean, seedAt: number, age = 0): Emitter[] {
  const L = lifeOf(f);
  const life = L - age;
  const keys = clip(levelKeys(f), age);
  const pos: Vec3 = [
    1.22 * f.at[0] + f.v[0] * age,
    1.14 * f.at[1] + .1 + f.v[1] * age - 0.5 * f.grav * age * age,
    f.at[2] + f.v[2] * age,
  ];
  const v: Vec3 = [f.v[0], f.v[1] - f.grav * age, f.v[2]];
  const sub = (sid: string, size: number, colorOverLifetime: Gradient, render: Emitter['render']): Emitter => ({
    id: `${id}_${sid}`, sub: true, anchor: 'source', loop: false, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: life, speed: 0, size, shape: { type: 'point' }, space: 'world', velocity: v, gravity: f.grav,
    colorOverLifetime, render,
  });
  const body = sub('body', 0.23, bodyGrad(L, age), { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 });
  const glow = sub('glow', 0.33, haloGrad(keys), { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 });
  const core = sub('core', 0.106, coreGrad(keys), { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.55, order: 2 });
  const seed: Emitter = {
    id, phase, anchor: 'source', loop, maxParticles: 2, rate: 0, bursts: [{ time: trigger(seedAt), count: 1 }],
    lifetime: SEED_S, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world',
    velocity: [pos[0] / SEED_S, pos[1] / SEED_S, pos[2] / SEED_S],
    colorOverLifetime: g([0, '#000000', 0], [1, '#000000', 0]),
    subEmitters: [{ trigger: 'death', emitter: body.id }, { trigger: 'death', emitter: glow.id }, { trigger: 'death', emitter: core.id }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  return [seed, body, glow, core];
}

/** Every firefly in the loop, plus the intro and outro replaying the neighbouring periods. */
const swarm: Emitter[] = FLIES.flatMap((f, i) => {
  const out = fly(`fly${i}`, f, 'loop', true, f.t);
  // Intro = the last INTRO seconds of the previous period.
  const s = f.t - PERIOD + INTRO;
  if (s >= 0) out.push(...fly(`fly${i}_intro`, f, 'intro', false, s));
  else if (-s < lifeOf(f) + SEED_S - 0.1) out.push(...fly(`fly${i}_intro`, f, 'intro', false, 0, -s));
  // Outro = the first OUTRO seconds of the next period.
  if (f.t < OUTRO) out.push(...fly(`fly${i}_outro`, f, 'outro', false, f.t));
  return out;
});

/** A loop layer, its intro copy and its outro copy (keeps the loop rate; what is in flight finishes after it). */
const steady = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];

// Pollen: tiny pale motes drifting and slowly sinking, catching the light (faint: the fireflies are the subject).
const spores: Emitter = {
  id: 'spores', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, rate: 2, bursts: [],
  lifetime: [2.4, 3.2], speed: [0.02, 0.08], size: [0.012, 0.016], rotation: [0, 360], shape: { type: 'sphere', radius: 1.1 },
  space: 'world', velocity: [0.08, -0.04, 0], noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.2, octaves: 2 },
  colorOverLifetime: g([0, '#8c9c66', 0], [0.15, '#8c9c66', 0.4], [0.8, '#76885a', 0.32], [1, '#76885a', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
};
const sporesPre: Emitter = { ...spores, id: 'spores_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], lifetime: [1, 2.3], colorOverLifetime: g([0, '#8c9c66', 0.36], [0.8, '#76885a', 0.32], [1, '#76885a', 0]) };

const emitters: Emitter[] = [sporesPre, ...steady(spores), ...swarm];

/** The swarm's faint light: a low glow, jumping with the synchronised flash; same value at both ends of the loop. */
const w = SYNC / PERIOD;
const lightLoop: [number, number][] = [[0, 0.4], [w - 0.03, 0.4], [w, 1.0], [w + 0.06, 0.45], [w + 0.15, 0.3], [0.85, 0.4], [1, 0.4]];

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
  materials: {},
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: '#cfe88a', intensity: [[0, 0.4], [1, 0.4]], range: 3 },
    { id: 'swarm', anchor: 'source', phase: 'loop', color: '#cfe88a', intensity: lightLoop, range: 3 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: '#cfe88a', intensity: [[0, 0.4], [1, 0.4]], range: 3 },
  ],
});
