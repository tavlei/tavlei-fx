// weapon_trail/ribbon, toon: a fat cel ribbon drawn by a weapon swing. The tip rides the rig's arc from `from` to `to`;
// it drops a dense stream of flat discs in world space in three nested bands (a dark outline, the element's mid band, a
// light band that is near-white at the tip), pointed at the head and tapering to a point at the tail, so the swing reads as one solid banded
// smear that follows the weapon's path and peels away from the tail. A small star glints on the tip and a few sparks
// fly off it mid-swing; at the end of the swing a star pops and the ribbon finishes peeling. Fire, physical, lightning, ice from their taxonomy ramps.
// Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** A trail band: a dense stream of discs dropped in world space by the moving tip. Each disc is born small, swells
 * to full width within a few frames and then shrinks to nothing, so the band comes to a point at the tip (a crescent
 * head, not a capsule) and thins steadily towards its tail; colour bands over life become bands along the length. */
const band = (id: string, size: number, life: number, order: number, rate = 240): Emitter =>
  em({
    id, phase: 'travel', loop: true, lifetime: life, size, rate, maxParticles: Math.ceil(rate * life) + 4, bursts: [{ time: 0, count: 1 }],
    space: 'world', sizeOverLifetime: [[0, 0.06], [0.38, 1], [0.6, 0.75], [1, 0]], render: sprite('disc', order),
  });

const look = (p: Palette): Record<string, Gradient> => ({
  outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1], [0.6, p[2], 0.85]]),
  light: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
  tip: bandsAt([[0, p[4], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  ready: bandsAt([[0, p[3], 1], [0.5, p[2], 0.8]]),
  end_back: bandsAt([[0, p[0], 1]]),
  end: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const emitters: Emitter[] = [
  // Anticipation: a small ring tightens on the tip.
  em({ id: 'ready', phase: 'anticipation', lifetime: 0.1, size: 0.8, sizeOverLifetime: [[0, 1], [1, 0.3]], render: sprite('ring_hard') }),
  // Outline and body share a lifetime, so the outline never outlives the body as a dark worm at the tail.
  band('outline', 0.64, 0.28, 0, 300),
  band('body', 0.52, 0.28, 1, 300),
  band('light', 0.34, 0.22, 2, 300),
  // Sparks shed from the tip through the middle of the swing: short stretched streaks, no outline.
  em({
    id: 'sparks', phase: 'travel', lifetime: [0.16, 0.22], size: [0.22, 0.27], speed: [3, 4], maxParticles: 10,
    bursts: [{ time: 0.17, count: 2 }, { time: 0.23, count: 2 }, { time: 0.29, count: 2 }], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: 3, sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched' as const, stretch: 0.07, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order: 4 },
  }),
  // Tip glint: rides the anchor.
  em({ id: 'tip', phase: 'travel', loop: true, lifetime: 0.05, size: 0.34, rate: 20, maxParticles: 2, rotation: 45, render: sprite('star', 3) }),
  // End of the swing: a tiny star pops where the tip stops.
  em({ id: 'end_back', phase: 'impact', lifetime: 0.12, size: 0.9, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 3) }),
  em({ id: 'end', phase: 'impact', lifetime: 0.11, size: 0.7, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 3) }),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;

export default defineEffect({
  id: 'weapon_trail/ribbon',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
