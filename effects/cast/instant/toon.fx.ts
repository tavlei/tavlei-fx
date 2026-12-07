// cast/instant, toon: the quickest cast, a hand flick. Anticipation (0.08 s): a few short streaks snap in from all
// around onto a small dot that swells at the hand. Release: a small banded pop (dark outline, saturated body, near-white
// heart) bursts past full size, a few fat streaks whip forward out of it, and a burst of motes is thrown forward
// toward the target, slowing and shrinking as they hand off to the delivery effect. Dissipation: one small lobed puff in
// the element's mid band (outlined) shrinks away. One look recoloured per element from its taxonomy ramp. Basic tier:
// small and short. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  dot_back: bandsAt([[0, p[2], 1]]),
  dot: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  puff_back: bandsAt([[0, p[0], 1], [0.6, p[0], 0.8]]),
  puff: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  motes: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
  flick: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  pop_back: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  pop_hot: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'flash';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const POP: [number, number][] = [[0, 0.5], [0.25, 1.25], [0.55, 1], [1, 0.3]];
const PUFF: [number, number][] = [[0, 0.4], [0.25, 1], [0.6, 1.05], [1, 0]];
const DOT: [number, number][] = [[0, 0.2], [1, 1]];

const emitters: Emitter[] = [
  // Dissipation puff behind everything: small, outlined, shrinks away.
  em({ id: 'puff_back', phase: 'release', lifetime: 0.26, size: 0.62, rotation: 20, bursts: [{ time: 0.04, count: 1 }], velocity: [0, 0.35, 0], sizeOverLifetime: PUFF, render: sprite('puff', -1) }),
  em({ id: 'puff', phase: 'release', lifetime: 0.26, size: 0.5, rotation: 20, bursts: [{ time: 0.04, count: 1 }], velocity: [0, 0.35, 0], sizeOverLifetime: PUFF, render: sprite('puff', -1) }),
  // Anticipation: short streaks snap in from all around onto the hand.
  em({ id: 'gather', phase: 'anticipation', lifetime: 0.09, size: [0.11, 0.13], speed: [-6.5, -5.5], maxParticles: 8,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.6 }, space: 'local', sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 0.5]], render: streak(0.035) }),
  // The dot swells at the hand (outlined).
  em({ id: 'dot_back', phase: 'anticipation', lifetime: 0.09, size: 0.5, sizeOverLifetime: DOT, render: sprite('disc') }),
  em({ id: 'dot', phase: 'anticipation', lifetime: 0.09, size: 0.38, sizeOverLifetime: DOT, render: sprite('disc') }),
  // Motes thrown forward toward the target: discs that slow, cool and shrink (the hand-off).
  em({ id: 'motes', phase: 'release', lifetime: [0.22, 0.28], size: [0.12, 0.16], speed: [0.8, 1.8], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.12 }, space: 'local', aim: true, velocity: [6, 0.8, 0],
    sizeOverLifetime: [[0, 1.2], [0.2, 1], [1, 0]], render: sprite('disc', 1) }),
  // The flick: a few fat streaks whipped forward out of the pop toward the target.
  em({ id: 'flick', phase: 'release', lifetime: [0.1, 0.13], size: [0.22, 0.26], speed: [0.4, 1], maxParticles: 4,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, space: 'local', aim: true, velocity: [6.5, 1.2, 0],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.3]], render: streak(0.06, 4) }),
  // The pop: three bands (outline, body, hot heart), past full size, then shrinks.
  em({ id: 'pop_back', phase: 'release', lifetime: 0.14, size: 1.3, rotation: 15, sizeOverLifetime: POP, render: sprite('flash', 3) }),
  em({ id: 'pop', phase: 'release', lifetime: 0.13, size: 1.08, rotation: 15, sizeOverLifetime: POP, render: sprite('flash', 3) }),
  em({ id: 'pop_hot', phase: 'release', lifetime: 0.11, size: 0.5, sizeOverLifetime: POP, render: sprite('disc', 3) }),
];

export default defineEffect({
  id: 'cast/instant',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.45,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.08 },
    { name: 'release', start: 0.08, end: 0.22 },
    { name: 'dissipation', start: 0.22, end: 0.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
