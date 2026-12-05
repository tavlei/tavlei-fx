// status/sleep, toon, arcane: a sleeping unit. Loop: "Zzz" floats up from above the head: hard crescent marks pop in
// one after another and drift up and to the side, slowing as they go, a pale violet face on a violet backing mark so
// they read on light ground (no letter sprite exists yet; `factory/texture-orders/toon_zzz.yaml` orders one); lobed,
// low saturation lilac mist puffs (violet outline, lilac body, pale highlight) hang and swell around the head; a few
// tiny dream motes twinkle. Proc (sleep starts or is re-applied): a purple mist puff: outlined lobed puffs pop round
// the body with a one-frame near-white first band. Outro: the mist thins out greyer and one last small mark floats off. Basic tier: small, low
// saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];
/** Low-saturation lilac mist (basic tier): light, so it never reads as dirt. */
const MIST = ['#efe6fa', '#cbb8e6', '#ab97cf', '#9a90b0'] as const;
/** Violet outline band of the mist puffs (mid value, never dark). */
const MIST_OUTLINE = '#9479c8';
/** Muted lilac marks for the Zzz: light face on a mid backing. */
const MARK = ['#fbf6ff', '#e8d4fa', '#7c4fc8', '#d2b0f2'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.9;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** A Zzz mark rises from the body centre hidden, pops in above the head and floats up and aside, slowing (gravity up). */
const floatUp = { velocity: [0.34, 1.1, 0] as [number, number, number], gravity: 0.45 };
const markSize: [number, number][] = [[0, 0], [0.2, 0], [0.25, 0.75], [0.31, 0.6], [0.85, 1.15], [1, 0.5]];

/** One banded, outlined puff layer: the body emitter spawns (on birth) an outline puff under it and a highlight puff
 * over it; all three share spawn point, motion, life and size curve, so they stay concentric. `flash` is an optional
 * near-white first band of the body (the proc's peak). */
const puffs = (id: string, o: Partial<Emitter>, size: number, curve: [number, number][], flash?: string): Emitter[] => {
  const motion = { velocity: o.velocity, gravity: o.gravity, lifetime: o.lifetime! };
  return [
    em({
      id: `${id}_outline`, sub: true, size: size * 1.16, maxParticles: o.maxParticles, bursts: [{ time: 0, count: 1 }], ...motion,
      colorOverLifetime: bandsAt([[0, MIST_OUTLINE, 1]]), sizeOverLifetime: curve,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
    }),
    em({
      id, size, ...o, subEmitters: [{ trigger: 'birth', emitter: `${id}_outline` }, { trigger: 'birth', emitter: `${id}_hi` }],
      colorOverLifetime: bandsAt(flash ? [[0, flash, 1], [0.12, MIST[1], 1]] : [[0, MIST[1], 1]]), sizeOverLifetime: curve,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist' },
    } as Emitter),
    em({
      id: `${id}_hi`, sub: true, size: size * 0.55, maxParticles: o.maxParticles, bursts: [{ time: 0, count: 1 }], ...motion,
      colorOverLifetime: bandsAt([[0, MIST[0], 1], [0.6, MIST[1], 1]]), sizeOverLifetime: curve,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist', order: 1 },
    }),
  ];
};

const build = (p: Palette): Emitter[] => [
  // Mist: lobed puffs hanging round the head, swelling slowly; hidden while they rise from the body centre. Each puff is
  // three flat bands: a violet outline puff, the lilac body and a small pale highlight puff (born with it, same path).
  ...puffs('mist', { phase: 'loop', loop: true, lifetime: 1, rate: 6, maxParticles: 10, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.28 }, velocity: [0, 0.55, 0], gravity: 0.3 }, 0.28,
    [[0, 0], [0.25, 0], [0.32, 1.05], [0.4, 0.95], [0.8, 1.1], [1, 0.4]]),
  // Proc: the mist puff. Lobed puffs pop out round the body, the first band near-white.
  ...puffs('puff', { phase: 'proc', lifetime: 0.6, maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.32 }, velocity: [0, 0.35, 0] }, 0.38,
    [[0, 0.3], [0.1, 1.25], [0.25, 1], [0.75, 1.1], [1, 0.3]], MIST[0]),
  // Zzz marks: a mid-lilac backing mark and the light face on it (same spawn, same motion, so they stay together).
  em({
    id: 'z_back', phase: 'loop', loop: true, lifetime: 1.15, size: 0.46, rate: 2, maxParticles: 4, rotation: -35,
    bursts: [{ time: 0, count: 1 }], ...floatUp,
    colorOverLifetime: bandsAt([[0, MARK[2], 1]]),
    sizeOverLifetime: markSize,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  }),
  em({
    id: 'z', phase: 'loop', loop: true, lifetime: 1.15, size: 0.36, rate: 2, maxParticles: 4, rotation: -35,
    bursts: [{ time: 0, count: 1 }], ...floatUp,
    colorOverLifetime: bandsAt([[0, MARK[0], 1], [0.3, MARK[1], 1], [0.7, MARK[3], 1]]),
    sizeOverLifetime: markSize,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Dream motes: a few tiny pale stars twinkle round the head.
  em({
    id: 'motes', phase: 'loop', loop: true, lifetime: [0.4, 0.6], size: [0.06, 0.08], rate: 5, maxParticles: 4,
    shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.6, 0], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, MARK[1], 1], [0.75, MIST[2], 0.8]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the mist thins out, greyer and fainter, and a last small mark floats off.
  em({
    id: 'outro_mist', phase: 'outro', lifetime: [0.5, 0.6], size: [0.24, 0.3], maxParticles: 4, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 3 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, MIST[2], 0.6], [0.55, MIST[3], 0.45]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [0.75, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'mist' },
  }),
  em({
    id: 'outro_z', phase: 'outro', lifetime: 0.55, size: 0.16, maxParticles: 1, rotation: -35, bursts: [{ time: 0, count: 1 }],
    velocity: [0.3, 0.9, 0], gravity: 0.6,
    colorOverLifetime: bandsAt([[0, MARK[1], 1], [0.5, MARK[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/sleep',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: grads(ARCANE) } },
  materials: {
    // Flat lobed puffs; `soft` fades them where they cut into the unit's body.
    mist: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters: build(ARCANE),
});
