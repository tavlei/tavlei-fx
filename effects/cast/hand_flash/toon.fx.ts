// cast/hand_flash, toon: a quick flash at the casting hand, the shortest cast. Anticipation: a ring pinches in and a
// small dot gathers (0.1 s). Release: a banded star pops past full size with a hard ring snapping out and a few stubby
// sparks. Dissipation: the sparks slow and shrink,
// one lobed puff fades in the element's low band. One look recoloured per element from its taxonomy ramp; dark inverts
// the value order. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    pinch_back: bandsAt([[0, ink, 0.9]]),
    pinch: bandsAt([[0, p[2], 1], [0.5, warm, 1]]),
    dot: bandsAt([[0, warm, 1], [0.5, hot, 1]]),
    // Light, small puff: the low warm band at low alpha, gone before the ring (no dark fill in the centre).
    puff: bandsAt([[0, hot, 0.9], [0.4, warm, 0.75], [0.75, warm, 0.4]]),
    ring: bandsAt([[0, warm, 1], [0.3, p[2], 1], [0.75, warm, 0.6]]),
    sparks: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, p[2], 1]]),
    flash: bandsAt([[0, hot, 1]]),
    star_back: bandsAt([[0, ink, 1], [0.7, ink, 0.5]]),
    star: bandsAt([[0, p[2], 1]]),
    star_hot: bandsAt([[0, hot, 1], [0.45, warm, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.holy!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const sprite = (texture: 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const streak = { mode: 'stretched' as const, stretch: 0.05, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 };
const POP: [number, number][] = [[0, 0.7], [0.25, 1.3], [0.55, 1], [1, 0.25]];

const emitters: Emitter[] = [
  // Anticipation: a ring pinches in onto a growing dot.
  em({ id: 'pinch_back', phase: 'anticipation', lifetime: 0.11, size: 1.76, sizeOverLifetime: [[0, 1], [1, 0.25]], render: sprite('ring_hard') }),
  em({ id: 'pinch', phase: 'anticipation', lifetime: 0.11, size: 1.64, sizeOverLifetime: [[0, 1], [1, 0.25]], render: sprite('ring_hard') }),
  em({ id: 'dot', phase: 'anticipation', lifetime: 0.11, size: 0.4, sizeOverLifetime: [[0, 0.2], [1, 1]], render: sprite('disc') }),
  // Dissipation puff behind the flash: small, light, dies before the ring.
  em({ id: 'puff', phase: 'release', lifetime: 0.17, size: 0.5, rotation: 20, bursts: [{ time: 0.06, count: 1 }], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.8]], render: { ...sprite('puff'), order: -2 } }),
  // Ring snaps out.
  em({ id: 'ring', phase: 'release', lifetime: 0.24, size: 2.18, sizeOverLifetime: [[0, 0.25], [0.35, 0.85], [1, 1.08]], render: { ...sprite('ring_hard'), order: -1 } }),
  // Stubby sparks out and slowing; leave a frame after the flash so the release frame stays clean. No outline on sparks.
  em({
    id: 'sparks', phase: 'release', lifetime: [0.24, 0.3], size: [0.3, 0.36], speed: [2.9, 3.6], maxParticles: 8,
    bursts: [{ time: 0.035, count: 7 }], shape: { type: 'circle', radius: 0.3 }, space: 'world', gravity: 0,
    sizeOverLifetime: [[0, 1], [1, 0.2]], render: { ...streak, order: 1 },
  }),
  // One-frame white burst on release, behind the star.
  em({ id: 'flash', phase: 'release', lifetime: 0.04, size: 2.6, rotation: 15, sizeOverLifetime: [[0, 0.8], [1, 1.1]], render: { ...sprite('flash'), order: 2 } }),
  // The star flash: outline, mid band, hot centre cooling to the warm band; pops past full size.
  em({ id: 'star_back', phase: 'release', lifetime: 0.15, size: 1.72, sizeOverLifetime: POP, render: { ...sprite('star'), order: 3 } }),
  em({ id: 'star', phase: 'release', lifetime: 0.15, size: 1.5, sizeOverLifetime: POP, render: { ...sprite('star'), order: 4 } }),
  em({ id: 'star_hot', phase: 'release', lifetime: 0.13, size: 0.82, sizeOverLifetime: POP, render: { ...sprite('star'), order: 6 } }),
];

export default defineEffect({
  id: 'cast/hand_flash',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.44,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'release', start: 0.1, end: 0.24 },
    { name: 'dissipation', start: 0.24, end: 0.44 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
