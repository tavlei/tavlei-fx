// impact/multi_hit, toon: a rapid string of jabs on one contact point that builds to a finisher. Four quick hits land
// 0.05 s apart, each a little bigger than the last and a hand's width from the previous one, alternating two shapes:
// a six-ray burst and a lobed smack, each with a white round core. Then the finisher lands at the centre, 1.5x the
// last jab: a big burst over a lobed smack and a spray of fat sparks. Every shape sits on a dark
// outline band, so it reads on a light background. The off-centre jabs ride invisible carriers that stop on their spot
// and fire the hit on death. Lightning keeps the shapes and swaps the ramp (pale blue core, violet outline).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], rotation: [0, 0], ...o,
  };
}

const POP: [number, number][] = [[0, 0.4], [0.2, 1.15], [0.45, 1], [1, 0.1]];
type Kind = 'burst' | 'smack';
/** A hit: [offset from the contact, time it lands, scale, shape, turn in degrees]. */
type Hit = { at: Vec3; t: number; s: number; kind: Kind; turn: number };
const HITS: Hit[] = [
  { at: [0, 0, 0], t: 0, s: 0.6, kind: 'burst', turn: 0 },
  { at: [0.2, 0.12, 0], t: 0.05, s: 0.7, kind: 'smack', turn: -30 },
  { at: [-0.16, 0.08, 0], t: 0.1, s: 0.8, kind: 'burst', turn: 20 },
  { at: [0.06, -0.17, 0], t: 0.15, s: 0.9, kind: 'smack', turn: 150 },
];
const FINISHER = { t: 0.21, s: 1.35 };

/** One hit's layers, back to front. `when`: phase + burst time for a direct hit, or `sub` for a carried one. */
function hit(p: Palette, id: string, kind: Kind, s: number, turn: number, when: Partial<Emitter>): Emitter[] {
  const rot: [number, number] = [turn, turn];
  const life = 0.13 + s * 0.05;
  const layers: Emitter[] = kind === 'burst'
    ? [
      em({ id: `${id}_back`, ...when, lifetime: life, size: 1.3 * s, rotation: rot, colorOverLifetime: bandsAt([[0, p[0], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 } }),
      em({ id: `${id}_body`, ...when, lifetime: life, size: 1.0 * s, rotation: rot,
        colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 } }),
      em({ id: `${id}_core`, ...when, lifetime: life * 0.75, size: 0.34 * s,
        colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } }),
    ]
    : [
      em({ id: `${id}_back`, ...when, lifetime: life, size: 1.0 * s, rotation: rot, colorOverLifetime: bandsAt([[0, p[0], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 } }),
      em({ id: `${id}_body`, ...when, lifetime: life, size: 0.82 * s, rotation: rot,
        colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 } }),
      em({ id: `${id}_core`, ...when, lifetime: life * 0.7, size: 0.3 * s,
        colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
        sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } }),
    ];
  layers.push(em({
    id: `${id}_sparks`, ...when, lifetime: [0.1, 0.13], size: [0.13 * s + 0.06, 0.15 * s + 0.06], speed: [3, 4],
    maxParticles: 4, bursts: [{ time: (when.bursts?.[0]?.time ?? 0), count: 3 }], shape: { type: 'circle', radius: 0.06 },
    rotation: undefined, colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }));
  return layers;
}

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  const out: Emitter[] = [];
  HITS.forEach((h, i) => {
    const id = `hit${i}`;
    if (h.t === 0) {
      out.push(...hit(p, id, h.kind, h.s, h.turn, { phase: 'impact', bursts: [{ time: 0, count: 1 }] }));
      return;
    }
    const layers = hit(p, id, h.kind, h.s, h.turn, { sub: true });
    out.push(em({
      // Carrier: invisible, stops on its spot and fires the hit there on death.
      id: `${id}_carrier`, phase: 'impact', lifetime: h.t, size: 0.01, velocity: carry(h.at, h.t),
      colorOverLifetime: [{ t: 0, color: p[0], a: 0 }, { t: 1, color: p[0], a: 0 }],
      subEmitters: layers.map((e) => ({ trigger: 'death' as const, emitter: e.id })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }), ...layers);
  });
  out.push(
    ...hit(p, 'fin_smack', 'smack', FINISHER.s * 0.9, 40, { phase: 'impact', bursts: [{ time: FINISHER.t, count: 1 }] }).filter((e) => !e.id.endsWith('_sparks') && !e.id.endsWith('_core')),
    ...hit(p, 'fin', 'burst', FINISHER.s, 12, { phase: 'impact', bursts: [{ time: FINISHER.t, count: 1 }] }),
  );
  // The finisher sprays more sparks than a jab.
  const fs = out.find((e) => e.id === 'fin_sparks')!;
  fs.bursts = [{ time: FINISHER.t, count: 7 }];
  fs.maxParticles = 8;
  return out;
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/multi_hit',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.5,
  seed: 1,
  phases: [{ name: 'impact', start: 0, end: 0.5 }],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
  feel: { hitstop: { seconds: 0.03 } },
});
