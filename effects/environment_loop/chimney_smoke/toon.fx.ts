// environment_loop/chimney_smoke, toon (neutral; idle): a thin column of smoke out of a chimney top, bending with the
// wind. Lobed puffs pop out of the chimney mouth with a small scale pop, swell as they rise and drift downwind (a steady
// sideways drift while the rise slows, so the column bends over), then shrink away at the top. Every puff carries its
// own dark outline: a larger dark lobe fired at the same spot with the same motion and turn, drawn behind all the light
// lobes, so the column reads as a dark-rimmed shape on dark and light backgrounds alike. The light lobes are lightest
// at the mouth (the brightest value sits at the source) and step darker as they rise. Intro: the whole column is there
// at once (prewarm: unseen carriers place puffs of every age along the path, each popping in), so the first frame is a
// full column; outro: the stream keeps going (a loop shown in a level has no visible end). Every loop layer is a
// steady stream, so the loop has no seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carried, carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.4;
const LOOP_END = 4.9;
const END = 5.4;

/** Wind: a steady sideways drift; the lift slows the rise (gravity > 0), so the path bends over downwind. */
const BEND = 0.72;
/** Three puff variants (start velocity, lifetime, turn): neighbours never move as one. */
const VARIANTS: { v: Vec3; life: number; rot: number }[] = [
  { v: [0.55, 1.3, 0], life: 1.85, rot: 0 },
  { v: [0.5, 1.36, 0.04], life: 1.75, rot: 125 },
  { v: [0.6, 1.25, -0.04], life: 1.95, rot: 245 },
];
/** Puffs per second over all variants. */
const RATE = 14;
/** A puff: pops out small past its size, swells as it rises, then shrinks away at the top (no fade to a haze). */
const PUFF: [number, number][] = [[0, 0.25], [0.06, 0.78], [0.12, 0.64], [0.6, 1.1], [0.85, 1.15], [1, 0]];
const SIZE = 0.34;
const RIM = 1.3;

/** The light lobe's bands over its life; the rim is one dark band. */
const LOBE: [number, string, number][] = [[0, N[4], 1], [0.12, N[3], 1], [0.45, N[2], 1], [0.78, N[1], 1]];
const RIM_BANDS: [number, string, number][] = [[0, N[1], 1], [0.6, N[0], 1]];

/** `curve` from share `t0` of the life on, rescaled to the rest of the life, with a pop in over its first share. */
function sliceCurve(curve: [number, number][], t0: number): Curve {
  const at = (t: number) => {
    for (let i = 1; i < curve.length; i++) {
      const [ta, va] = curve[i - 1]!, [tb, vb] = curve[i]!;
      if (t <= tb) return va + ((vb - va) * (t - ta)) / (tb - ta);
    }
    return curve[curve.length - 1]![1];
  };
  const rest = curve.filter(([t]) => t > t0).map(([t, v]): [number, number] => [(t - t0) / (1 - t0), v]);
  const v0 = at(t0);
  return [[0, v0 * 0.3], [0.07, v0 * 1.12], [0.14, v0], ...rest.filter(([t]) => t > 0.14)];
}
function sliceBands(stops: [number, string, number][], t0: number): Gradient {
  const live = stops.filter(([t], i) => i + 1 >= stops.length || stops[i + 1]![0] > t0);
  return bandsAt(live.map(([t, c, a], i): [number, string, number] => [i === 0 ? 0 : (t - t0) / (1 - t0), c, a]));
}

const grads: Record<string, Gradient> = {};
const hidden = bandsAt([[0, '#ffffff', 0]]);

/** One lobe (rim or light) of a variant; stacks exactly on its partner (same spot, motion, life and turn). */
const lobe = (id: string, k: number, rim: boolean, life: number, vel: Vec3, curve: Curve): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 24,
  lifetime: life, speed: 0, size: rim ? SIZE * RIM : SIZE, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: vel, gravity: BEND, rotation: [VARIANTS[k]!.rot, VARIANTS[k]!.rot],
  colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: rim ? 0 : 1 },
});

const CARRY_LIFE = 0.05;
const emitters: Emitter[] = [];
VARIANTS.forEach((va, k) => {
  // The steady stream: an unseen carrier at the mouth fires the rim and the light lobe together.
  emitters.push(lobe(`rim${k}`, k, true, va.life, va.v, PUFF), lobe(`puff${k}`, k, false, va.life, va.v, PUFF));
  grads[`rim${k}`] = bandsAt(RIM_BANDS);
  grads[`puff${k}`] = bandsAt(LOBE);
  for (const phase of ['loop', 'outro'] as const)
    emitters.push({
      id: `mouth${k}${phase === 'outro' ? '_out' : ''}`, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 6,
      lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate: RATE / VARIANTS.length, bursts: [],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: `rim${k}` }, { trigger: 'death', emitter: `puff${k}` }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    });
});
// Prewarm: puffs of every age along the path, so the column is whole from the first frame.
const SPACING = 1 / RATE;
for (let j = 1; ; j++) {
  const k = j % VARIANTS.length, va = VARIANTS[k]!;
  const age = j * SPACING;
  if (age > va.life - 0.15) break;
  const at = carried(va.v, age, BEND);
  const vel: Vec3 = [va.v[0], va.v[1] - BEND * age, va.v[2]];
  const t0 = age / va.life, life = va.life - age;
  emitters.push(
    lobe(`rim_w${j}`, k, true, life, vel, sliceCurve(PUFF, t0)),
    lobe(`puff_w${j}`, k, false, life, vel, sliceCurve(PUFF, t0)),
    {
      id: `warm${j}`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'world', velocity: carry(at, CARRY_LIFE), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: `rim_w${j}` }, { trigger: 'death', emitter: `puff_w${j}` }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
  );
  grads[`rim_w${j}`] = sliceBands(RIM_BANDS, t0);
  grads[`puff_w${j}`] = sliceBands(LOBE, t0);
}
// Intro: the mouth starts streaming at once, as in the loop.
VARIANTS.forEach((_, k) =>
  emitters.push({ ...emitters.find((e) => e.id === `mouth${k}`)!, id: `mouth${k}_in`, phase: 'intro', loop: false }));

const all: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, grads[e.id] ?? hidden]));

export default defineEffect({
  id: 'environment_loop/chimney_smoke',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: all } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: all[e.id]! })),
});
