// weapon_trail/enchant, toon: an element enchant riding a weapon swing. Anticipation: the element catches on the tip
// with a scale pop. Travel: the tip rides the rig's arc from `from` to `to` wrapped in a banded element star, leaving one
// continuous tapered swoosh (three nested ribbons, FXIR trail); element licks peel off the tip and stream back against the swing
// (stretched tapered streaks, hot at birth, cooling as they shrink; the tail licks die first) and small star motes spit out around them, so the weapon looks charged rather
// than smeared. Impact: a small banded burst where the tip stops; the last licks rise and go out. Fire, physical,
// lightning, ice from their taxonomy ramps. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The swing: the weapon tip rides the `projectile` anchor from `from` over an arc to `to` during travel (motion arc). */
const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.1 },
  { name: 'travel' as const, start: 0.1, end: 0.5 },
  { name: 'impact' as const, start: 0.5, end: 0.54 },
  { name: 'dissipation' as const, start: 0.54, end: 0.85 },
];
const SWING_HEIGHT = 0.9;
const DURATION = 0.85;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'soft_circle' | 'streak';
const sprite = (texture: Tex, order = 0, blend: 'alpha' | 'additive' = 'alpha') => ({ mode: 'billboard' as const, texture, blend, intensity: 1, order });
/** Swing time: the tip rides the arc for the whole travel phase. */
const SWING = PHASES[1].end - PHASES[1].start;
/** A trail band: one particle rides the tip and draws a real ribbon (FXIR `trail`) of `len` seconds behind it, so the
 * band is one continuous strip with hard edges, not a stack of stamped discs (those were spaced one simulation step
 * apart, ~0.1 units at swing speed, and showed as bead chains wherever they were small). The width curve runs head (0)
 * to tail (1): pointed head, full width a quarter back, thinning to the tail. After the swing the tip stops, the
 * ribbon keeps recording the same point and peels away from its tail; the particle dies as the ribbon is gone. */
const band = (id: string, size: number, len: number, order: number): Emitter => {
  const life = SWING + len;
  return em({
    id, phase: 'travel', lifetime: life, size,
    trail: { lifetime: len / life, width: [[0, 0.12], [0.22, 1], [0.6, 0.62], [1, 0.05]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  });
};

const look = (p: Palette): Record<string, Gradient> => ({
  catch_back: bandsAt([[0, p[0], 1]]),
  catch: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  // Bands stay hidden for their first ~0.09 s: a ribbon of a few records folds into a bow tie.
  swoosh_back: bandsAt([[0, p[1], 0], [0.13, p[1], 1]]),
  swoosh: bandsAt([[0, p[2], 0], [0.13, p[2], 1]]),
  swoosh_hot: bandsAt([[0, p[3], 0], [0.18, p[3], 1]]),
  licks: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]),
  motes: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  ball_back: bandsAt([[0, p[0], 1]]),
  ball: bandsAt([[0, p[3], 1]]),
  ball_hot: bandsAt([[0, p[4], 1]]),
  burst_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.7]]),
  burst: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
});

/** A lick: shed at the tip, drifting slowly forward-and-down (aimed: local +X is the swing direction), far slower than
 * the tip, so it is left behind. A stretched streak reaches back from its velocity, so its fat head sits on the blade
 * line and its thin tail rises back along the trail: a flame tongue, wisp or crackle peeling off. Licks shrink fast,
 * so the ones near the tail go out before the ones at the tip. */
const lick = (id: string, size: [number, number], order: number): Emitter =>
  em({
    id, phase: 'travel', loop: true, aim: true, lifetime: [0.2, 0.26], size, speed: [0.2, 0.4], rate: 40, maxParticles: 14, bursts: [],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [1.3, -0.85, 0],
    sizeOverLifetime: [[0, 0.6], [0.12, 1], [0.55, 0.55], [1, 0]], render: { mode: 'stretched' as const, stretch: 0.2, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order },
  });
/** The element ball on the tip, three bands, re-born every frame so it rides the anchor. */
const ball = (id: string, size: number, order: number): Emitter =>
  em({ id, phase: 'travel', loop: true, lifetime: 0.04, size, rate: 30, maxParticles: 2, rotation: 45, render: sprite('star', order) });

const emitters: Emitter[] = [
  em({ id: 'catch_back', phase: 'anticipation', lifetime: 0.1, size: 0.62, sizeOverLifetime: [[0, 0.2], [0.5, 1.25], [1, 1]], render: sprite('star', 0) }),
  em({ id: 'catch', phase: 'anticipation', lifetime: 0.1, size: 0.48, sizeOverLifetime: [[0, 0.2], [0.5, 1.25], [1, 1]], render: sprite('star', 1) }),
  // One continuous tapered swoosh under the licks: three nested bands, light at the tip, ties the licks into one swing.
  band('swoosh_back', 0.42, 0.28, 0),
  band('swoosh', 0.32, 0.28, 1),
  band('swoosh_hot', 0.15, 0.16, 1),
  lick('licks', [0.34, 0.42], 2),
  em({
    id: 'motes', phase: 'travel', loop: true, lifetime: [0.25, 0.35], size: [0.1, 0.14], speed: [1, 1.6], rate: 30, maxParticles: 14, bursts: [],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 45],
    sizeOverLifetime: [[0, 1], [1, 0]], render: sprite('star', 2),
  }),
  ball('ball_back', 0.7, 2),
  ball('ball', 0.56, 3),
  ball('ball_hot', 0.3, 4),
  em({ id: 'burst_back', phase: 'impact', lifetime: 0.12, size: 0.9, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 3) }),
  em({ id: 'burst', phase: 'impact', lifetime: 0.11, size: 0.7, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 4) }),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'weapon_trail/enchant',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
