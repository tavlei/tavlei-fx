// heal/bloom, toon (holy, nature; defensive): a one-shot restore burst on a unit, soft and rising, easy to tell from
// damage (nothing flies out hard, everything goes up). Anticipation: a pale ring gathers on the ground and a soft glow
// swells. Impact (the bloom): a flat flower opens on the ground under the unit (two lobed rosettes, outlined, the
// inner one lighter and turned, a round light lobed heart), a halo ring pops up the body, plus-shaped sparkles and round motes rise. Hold and
// dissipation: the flower closes and fades in steps, the element's flavour floats up (holy feathers, nature leaves and
// petals). Medium size, low saturation (mid bands of the ramp), the glow is the only soft layer (defensive tier).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const petal = bandsAt([[0, p[2], 1], [0.55, p[1], 0.95], [0.8, p[1], 0.6]]);
  const petalBack = bandsAt([[0, p[0], 0.9], [0.55, p[0], 0.75], [0.8, p[0], 0.4]]);
  return {
    glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.3, color: p[2], a: 0.07 }, { t: 0.7, color: p[2], a: 0.05 }, { t: 1, color: p[1], a: 0 }],
    gather_back: bandsAt([[0, p[0], 0], [0.2, p[0], 0.7], [0.8, p[0], 0.5]]),
    gather: bandsAt([[0, p[2], 0], [0.2, p[3], 0.9], [0.8, p[4], 1]]),
    petals_a_back: petalBack,
    petals_b_back: petalBack,
    petals_a: petal,
    petals_b: bandsAt([[0, p[4], 1], [0.55, p[3], 0.95], [0.8, p[2], 0.6]]),
    heart: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]]),
    halo_back: bandsAt([[0, p[0], 0.85], [0.5, p[0], 0.6], [0.8, p[0], 0.3]]),
    halo: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.8], [0.8, p[1], 0.45]]),
    plus: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.9]]),
    motes: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]]),
    fl_feathers: only(el, ['holy'], bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.8]])),
    fl_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 0.85]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.holy!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent' | 'puff';
const ALPHA = (texture: Tex) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const FLAT = (texture: Tex, rotation = 0) => ({ rotation, render: { mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 } });
/** The flower: opens past full size, holds, closes in. */
const OPEN: [number, number][] = [[0, 0.1], [0.18, 1.12], [0.28, 1], [0.7, 0.95], [1, 0.3]];

const emitters: Emitter[] = [
  // The soft swell behind the body: the only additive layer, low.
  em({ id: 'glow', phase: 'anticipation', lifetime: 1.1, size: 1.5, sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.9]], velocity: [0, 0.4, 0], space: 'world', render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 } }),
  // Anticipation: a pale ring gathers onto the unit's feet.
  em({ id: 'gather_back', phase: 'anticipation', lifetime: 0.22, size: 2.05, ...FLAT('ring_hard'), sizeOverLifetime: [[0, 1], [0.85, 0.4], [1, 0.35]] }),
  em({ id: 'gather', phase: 'anticipation', lifetime: 0.22, size: 1.95, ...FLAT('ring_hard'), sizeOverLifetime: [[0, 1], [0.85, 0.4], [1, 0.35]] }),
  // Impact: the flower opens flat on the ground, dark outline under the petals, a light heart in the middle.
  em({ id: 'petals_a_back', phase: 'impact', lifetime: 1.0, size: 2.05, ...FLAT('puff', 0), sizeOverLifetime: OPEN }),
  em({ id: 'petals_a', phase: 'impact', lifetime: 1.0, size: 1.9, ...FLAT('puff', 0), sizeOverLifetime: OPEN }),
  em({ id: 'petals_b_back', phase: 'impact', lifetime: 0.96, size: 1.25, ...FLAT('puff', 30), sizeOverLifetime: OPEN }),
  em({ id: 'petals_b', phase: 'impact', lifetime: 0.96, size: 1.12, ...FLAT('puff', 30), sizeOverLifetime: OPEN }),
  em({ id: 'heart', phase: 'impact', lifetime: 0.8, size: 0.5, ...FLAT('puff', 15), sizeOverLifetime: [[0, 0.2], [0.2, 1.2], [0.35, 1], [1, 0.2]] }),
  // A halo ring pops and climbs the body.
  em({ id: 'halo_back', phase: 'impact', lifetime: 0.7, size: 1.35, velocity: [0, 2.2, 0], space: 'world', ...FLAT('ring_hard'), sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [1, 0.7]] }),
  em({ id: 'halo', phase: 'impact', lifetime: 0.7, size: 1.28, velocity: [0, 2.2, 0], space: 'world', ...FLAT('ring_hard'), sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [1, 0.7]] }),
  // Rising plus-sparkles (four-point stars) with outlines, and small round motes.
  em({
    id: 'plus', phase: 'impact', lifetime: [0.8, 1.0], size: [0.24, 0.3], maxParticles: 8, bursts: [{ time: 0.03, count: 6 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 1.3, 0], speed: [0.1, 0.3],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.3, 1], [1, 0.2]], render: ALPHA('star'),
  }),
  em({
    id: 'motes', phase: 'impact', lifetime: [0.7, 1.0], size: [0.06, 0.09], maxParticles: 20, bursts: [{ time: 0, count: 10 }], rate: 18, loop: true,
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 1.1, 0],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0]], render: ALPHA('disc'),
  }),
  // Flavour, floating up after the bloom: holy feathers (tumbling crescents), nature leaves and petals.
  em({
    id: 'fl_feathers', phase: 'hold', lifetime: [0.7, 0.9], size: [0.14, 0.18], maxParticles: 6, bursts: [{ time: 0, count: 3 }], rate: 4, loop: true,
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0.15, 0.8, 0], rotation: [-40, 40],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [1, 0.3]], render: ALPHA('crescent'),
  }),
  em({
    id: 'fl_leaves', phase: 'hold', lifetime: [0.7, 0.9], size: [0.2, 0.26], maxParticles: 8, bursts: [{ time: 0, count: 4 }], rate: 6, loop: true,
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0.3, 0.8, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [1, 0.3]], render: ALPHA('crescent'),
  }),
];

export default defineEffect({
  id: 'heal/bloom',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.36 },
    { name: 'hold', start: 0.36, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
