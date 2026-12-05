// weapon_trail/glow, toon: a glowing weapon edge leaving a light-streak in the air. The tip rides the rig's arc from
// `from` to `to`; it leaves a thin bright line (near-white core over a light band) inside a wide translucent halo band
// in the element's mid colour, all flat discs in world space that taper to the tail. A soft glow (the only soft layer,
// low alpha) rides the tip, and small four-point sparkles shed off the line and hang a moment after it has gone, so the
// glow lingers longer and reads lighter than weapon_trail/ribbon's solid smear. Fire, physical, lightning, ice from their
// taxonomy ramps. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** A trail band: a dense stream of discs dropped in world space by the moving tip; each shrinks to nothing, so the
 * band tapers from the tip to its tail, and colour bands over life become bands along the trail's length. */
const band = (id: string, size: number, life: number, order: number, rate = 240): Emitter =>
  em({
    id, phase: 'travel', loop: true, lifetime: life, size, rate, maxParticles: Math.ceil(rate * life) + 4, bursts: [{ time: 0, count: 1 }],
    space: 'world', sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]], render: sprite('disc', order),
  });

const look = (p: Palette): Record<string, Gradient> => ({
  ready: bandsAt([[0, p[3], 1], [0.5, p[2], 0.8]]),
  halo_edge: bandsAt([[0, p[1], 0.75], [0.5, p[1], 0.5]]),
  halo: bandsAt([[0, p[2], 0.55], [0.5, p[2], 0.35]]),
  line: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  core: bandsAt([[0, p[4], 1]]),
  bloom: bandsAt([[0, p[3], 0.35]]),
  sparkles: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 0.8]]),
  end: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const emitters: Emitter[] = [
  em({ id: 'ready', phase: 'anticipation', lifetime: 0.1, size: 0.7, sizeOverLifetime: [[0, 1], [1, 0.3]], render: sprite('ring_hard') }),
  // Halo: wide, translucent, with a thin darker rim band so the line keeps its edge on light ground.
  band('halo_edge', 0.66, 0.3, 0),
  band('halo', 0.56, 0.3, 1),
  // The bright line inside it.
  band('line', 0.2, 0.26, 2),
  band('core', 0.1, 0.2, 3),
  // Soft bloom on the tip.
  em({ id: 'bloom', phase: 'travel', loop: true, lifetime: 0.06, size: 1, rate: 20, maxParticles: 2, render: sprite('soft_circle', 4, 'additive') }),
  // Sparkles: shed off the line, drift a little and hang after the trail is gone.
  em({
    id: 'sparkles', phase: 'travel', loop: true, lifetime: [0.35, 0.5], size: [0.14, 0.2], speed: [0.2, 0.5], rate: 40, maxParticles: 24,
    bursts: [], shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation: [0, 45],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]], render: sprite('star', 3),
  }),
  em({ id: 'end', phase: 'impact', lifetime: 0.1, size: 0.55, rotation: 45, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 4) }),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.lightning!;

export default defineEffect({
  id: 'weapon_trail/glow',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
