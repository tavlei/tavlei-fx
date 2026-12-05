// splash/drip, toon (water, poison): one drop. Anticipation: a bead swells in the air, squashes and lets go; it falls
// as a fat teardrop (a round head disc with a tapered streak tail above it, dark outline band, a gloss dot near its top).
// Impact: a small star flash, a low crown of short drops thrown up and out, a flat splat ring and a rebound jet (one
// drop popping straight up and back). Linger: a flat puddle with a darker rim that shrinks away last. Side rig view.
// The bead and the drop sit at the drop height through invisible carriers (a sub emitter is born where its carrier
// dies); head and tail ride two carriers OFF apart and fall together. The ground layers start on the impact phase, the
// moment the head lands. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Drop height of the head (m), the tail sits OFF above it; fall acceleration (m/s^2); the drop lives exactly the
 * head's fall, so it dies on the ground. */
const H = 1.2;
const OFF = 0.16;
const G = 22;
const FALL = Math.sqrt((2 * H) / G);
/** Carriers fly up in CARRY s; the bead hangs from the first, the drop falls from the second pair. */
const CARRY = 0.02;
const HANG = 0.17;
const T = HANG + CARRY + FALL; // impact time

const look = (p: Palette): Record<string, Gradient> => ({
  carrier: bandsAt([[0, p[2], 0]]),
  carrier_head: bandsAt([[0, p[2], 0]]),
  carrier_tail: bandsAt([[0, p[2], 0]]),
  carrier_gloss: bandsAt([[0, p[2], 0]]),
  carrier_bead_gloss: bandsAt([[0, p[2], 0]]),
  bead_rim: bandsAt([[0, p[1], 1]]),
  bead: bandsAt([[0, p[2], 1]]),
  bead_gloss: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  tail_rim: bandsAt([[0, p[1], 1]]),
  head_rim: bandsAt([[0, p[1], 1]]),
  tail: bandsAt([[0, p[2], 1]]),
  head: bandsAt([[0, p[2], 1]]),
  head_gloss: bandsAt([[0, p[4], 1]]),
  puddle_rim: bandsAt([[0, p[1], 0.95], [0.6, p[1], 0.7], [0.85, p[1], 0.35]]),
  puddle: bandsAt([[0, p[3], 0.95], [0.3, p[2], 0.85], [0.85, p[2], 0.35]]),
  splat_ring_back: bandsAt([[0, p[1], 1], [0.5, p[1], 0.6]]),
  splat_ring: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.7]]),
  crown: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  jet_back: bandsAt([[0, p[1], 1]]),
  jet: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  flash_back: bandsAt([[0, p[2], 1]]),
  flash: bandsAt([[0, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.water!;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const sub = { sub: true, phase: undefined } as const;
/** Ground layers start on the impact phase, when the drop lands under the anchor. */
const hit = { phase: 'impact' } as const;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const sprite = (texture: 'disc' | 'streak' | 'star') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const tear = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 });
const flat = (texture: 'disc' | 'ring_hard', order?: number) =>
  ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** The streak mask turned so its round head points down and its tail up. */
const TAIL_ROT = -90;
const fall = { lifetime: FALL, gravity: G, sizeOverLifetime: [[0, 0.9], [0.3, 1], [1, 1.04]] as [number, number][] };
const swell: [number, number][] = [[0, 0.2], [0.55, 1], [0.8, 1.12], [1, 0.9]];

// Draw order: the puddle under everything (order -1), the gloss dots over the drop (order 1); else emitter order:
// outline bands before their fills. The crown drops have no outline (random spray, a back band would not line up).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Puddle: a flat pool that spreads with the splat and shrinks away last.
  em({ id: 'puddle_rim', ...hit, lifetime: 0.7, size: 1.1, sizeOverLifetime: [[0, 0.2], [0.12, 1.08], [0.3, 1], [1, 0.45]], render: flat('disc', -1) }),
  em({ id: 'puddle', ...hit, lifetime: 0.7, size: 0.9, sizeOverLifetime: [[0, 0.2], [0.12, 1.08], [0.3, 1], [1, 0.4]], render: flat('disc', -1) }),
  // Carriers: invisible, they put the bead and the drop at the drop height.
  em({
    id: 'carrier', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, H / CARRY, 0],
    subEmitters: deathOf('bead_rim', 'bead'), render: sprite('disc'),
  }),
  em({
    id: 'carrier_bead_gloss', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, (H + 0.045) / CARRY, 0],
    subEmitters: deathOf('bead_gloss'), render: sprite('disc'),
  }),
  em({
    id: 'carrier_gloss', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, (H + 0.04) / CARRY, 0],
    bursts: [{ time: HANG, count: 1 }], subEmitters: deathOf('head_gloss'), render: sprite('disc'),
  }),
  em({
    id: 'carrier_tail', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, (H + OFF) / CARRY, 0],
    bursts: [{ time: HANG, count: 1 }], subEmitters: deathOf('tail_rim', 'tail'), render: sprite('disc'),
  }),
  em({
    id: 'carrier_head', phase: 'anticipation', lifetime: CARRY, size: 0.01, velocity: [0, H / CARRY, 0],
    bursts: [{ time: HANG, count: 1 }], subEmitters: deathOf('head_rim', 'head'), render: sprite('disc'),
  }),
  // Bead: swells, overshoots, squashes and lets go (the drop takes over where it vanishes).
  em({ id: 'bead_rim', ...sub, lifetime: HANG, size: 0.32, sizeOverLifetime: swell, render: sprite('disc') }),
  em({ id: 'bead', ...sub, lifetime: HANG, size: 0.26, sizeOverLifetime: swell, render: sprite('disc') }),
  em({ id: 'bead_gloss', ...sub, lifetime: HANG, size: 0.07, sizeOverLifetime: [[0, 0], [0.45, 0], [0.6, 1], [0.8, 1.12], [1, 0.9]], render: { ...sprite('disc'), order: 1 } }),
  // The drop: a round head with a tapered tail above it, outline bands behind; it dies on the ground.
  em({ id: 'tail_rim', ...sub, ...fall, size: 0.58, rotation: TAIL_ROT, render: sprite('streak') }),
  em({ id: 'head_rim', ...sub, ...fall, size: 0.3, render: sprite('disc') }),
  em({ id: 'tail', ...sub, ...fall, size: 0.46, rotation: TAIL_ROT, render: sprite('streak') }),
  em({ id: 'head', ...sub, ...fall, size: 0.24, render: sprite('disc') }),
  em({ id: 'head_gloss', ...sub, ...fall, size: 0.07, render: { ...sprite('disc'), order: 1 } }),
  // Splat ring: a flat ring snaps out on the ground with a dark band behind it; gone before the crown lands.
  em({ id: 'splat_ring_back', ...hit, lifetime: 0.3, size: 1.5, sizeOverLifetime: [[0, 0.2], [0.35, 0.85], [1, 1]], render: flat('ring_hard') }),
  em({ id: 'splat_ring', ...hit, lifetime: 0.3, size: 1.4, sizeOverLifetime: [[0, 0.2], [0.35, 0.85], [1, 1]], render: flat('ring_hard') }),
  // Crown: short drops thrown up and out, stretched by speed, falling back as they shrink.
  em({
    id: 'crown', ...hit, lifetime: [0.3, 0.36], size: [0.14, 0.17], speed: [1.1, 1.6], velocity: [0, 2.8, 0], gravity: 12, maxParticles: 16,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'circle', radius: 0.1 },
    sizeOverLifetime: [[0, 0.5], [0.12, 1.15], [0.5, 0.9], [1, 0.25]], render: tear(0.025),
  }),
  // Rebound jet: one round drop pops straight up a beat after the hit and falls back.
  em({
    id: 'jet_back', ...hit, lifetime: 0.44, size: 0.26, velocity: [0, 2.6, 0], gravity: 12, bursts: [{ time: 0.06, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]], render: tear(0.02),
  }),
  em({
    id: 'jet', ...hit, lifetime: 0.44, size: 0.18, velocity: [0, 2.6, 0], gravity: 12, bursts: [{ time: 0.06, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]], render: tear(0.018),
  }),
  // Contact flash: a small star, near-white, one or two frames: the brightest moment of the effect.
  em({ id: 'flash_back', ...hit, lifetime: 0.12, size: 0.8, velocity: [0, 0.1, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]], render: sprite('star') }),
  em({ id: 'flash', ...hit, lifetime: 0.12, size: 0.6, velocity: [0, 0.1, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]], render: sprite('star') }),
];

export default defineEffect({
  id: 'splash/drip',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.25,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: T + 0.15 },
    { name: 'linger', start: T + 0.15, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.25 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
