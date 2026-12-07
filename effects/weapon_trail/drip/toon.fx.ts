// weapon_trail/drip, toon: a blade coated in a liquid element that drips as it swings. Anticipation: a fat drop swells
// on the tip with a scale pop. Travel: the tip rides the rig's arc from `from` to `to` as a banded goo blob, leaving a
// thick three-band coating ribbon (FXIR trail); drops shed off the tip all along the swing: outlined teardrops (a disc
// body stretched by its fall, the same quad drawn as a dark ring_hard rim, a hot highlight leading) that hang back,
// fall under gravity and stretch as they speed up. Each drop that reaches the ground leaves a flat outlined splat that
// spreads with a scale pop and shrinks away, and throws two tiny splash beads. Impact: as the tip stops, a fan of
// bigger drops is flung forward off it. Dissipation: the coating peels off from its tail, the last drops land, the splats
// shrink out (last). Fire (molten drips), poison and water from their taxonomy ramps. Basic tier. Elevated rig view so
// the splats on the ground read. The tip blob carries a gloss crescent, not a centre dot (no bullseye). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.1 },
  { name: 'travel' as const, start: 0.1, end: 0.5 },
  { name: 'impact' as const, start: 0.5, end: 0.55 },
  { name: 'dissipation' as const, start: 0.55, end: 1.4 },
];
const DURATION = 1.4;
const SWING_HEIGHT = 0.8;
const SWING = PHASES[1].end - PHASES[1].start;

type Look = (p: Palette) => Gradient;
const LOOKS: Record<string, Look> = {};
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter {
  LOOKS[o.id] = look;
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const stretched = (texture: Tex, stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1, order });
const flatOn = (texture: Tex, order = 0) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** A drop dies where it touches the ground (its death sub emitters then lay the splat there). */
const land = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };

// ---------------------------------------------------------------- coating ribbon
/** A coating band: one particle riding the tip draws a ribbon (FXIR trail) of `len` s behind it; after the swing the
 * tip stops and the ribbon peels away from its tail. Width head (0) to tail (1): a round head, thick body, thin tail. */
const band = (id: string, size: number, len: number, order: number, look: Look): Emitter => {
  const life = SWING + len;
  return em({
    id, phase: 'travel', lifetime: life, size,
    // Grows in, then thins to nothing over 0.14 s after the tip stops: no leftover sliver hangs in the air.
    sizeOverLifetime: [[0, 0.3], [0.08 / life, 1], [SWING / life, 1], [(SWING + 0.14) / life, 0], [1, 0]],
    trail: { lifetime: len / life, width: [[0, 0.5], [0.15, 1], [0.55, 0.7], [1, 0.12]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  }, look);
};

// ---------------------------------------------------------------- drops
/** Drop size over life: pops in at the tip, holds, shrinks only in its last moments (most land before that). */
const DROP_SIZE: Curve = [[0, 0.4], [0.08, 1.15], [0.18, 1], [0.85, 0.95], [1, 0.3]];
type Kind = { id: string; v: Vec3; g: number; size: number; life: number };
/** Drop kinds: a fixed velocity each (hanging back against the swing, +X), so a drop's rim and highlight (birth sub
 * emitters) fly exactly with its body. */
const KINDS: Kind[] = [
  { id: 'a', v: [-0.5, -0.3, 0.1], g: 12, size: 0.2, life: 1.0 },
  { id: 'b', v: [-0.2, 0.4, -0.15], g: 12, size: 0.15, life: 1.0 },
];
/** Impact fling: bigger drops flung forward off the stopping tip. */
const FLING: Kind[] = [
  { id: 'f1', v: [1.6, 0.6, 0.2], g: 12, size: 0.22, life: 1.0 },
  { id: 'f2', v: [2.2, 0, -0.2], g: 12, size: 0.18, life: 1.0 },
  { id: 'f3', v: [1.1, 1.0, 0], g: 12, size: 0.16, life: 1.0 },
];
const STRETCH = 0.06;
const splatSubs = ['splat_rim', 'splat', 'splash'];
/** One drop: the body (parent) and two birth subs drawn on the same quad (dark ring rim on top, hot highlight). */
const drop = (k: Kind, parent: Partial<Emitter>): Emitter[] => {
  const common = { space: 'world' as const, velocity: k.v, gravity: k.g, lifetime: k.life, collision: land, sizeOverLifetime: DROP_SIZE };
  return [
    em({
      id: `drop_${k.id}`, ...common, size: k.size, maxParticles: 24, render: stretched('disc', STRETCH, 1), ...parent,
      subEmitters: [
        { trigger: 'birth', emitter: `drop_${k.id}_rim` }, { trigger: 'birth', emitter: `drop_${k.id}_hot` },
        ...splatSubs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      ],
    }, (p) => bandsAt([[0, p[3], 1], [0.15, p[2], 1]])),
    em({ id: `drop_${k.id}_rim`, sub: true, ...common, size: k.size, maxParticles: 24, render: stretched('ring_hard', STRETCH, 2) }, (p) => bandsAt([[0, p[0], 1]])),
    em({ id: `drop_${k.id}_hot`, sub: true, ...common, size: k.size * 0.42, maxParticles: 24, render: stretched('disc', STRETCH, 3) }, (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1]])),
  ];
};

/** Splat: a flat puddle where a drop lands, spreading with a pop, holding, then shrinking away. */
const SPLAT_SIZE: Curve = [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.6, 0.95], [1, 0]];
const splat = (id: string, size: number, order: number, look: Look) =>
  em({ id, sub: true, space: 'world', maxParticles: 40, lifetime: 0.45, size, sizeOverLifetime: SPLAT_SIZE, render: flatOn('disc', order) }, look);

const emitters: Emitter[] = [
  // Ground (lowest orders): the splats.
  splat('splat_rim', 0.36, -3, (p) => bandsAt([[0, p[0], 1]])),
  splat('splat', 0.29, -2, (p) => bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]])),
  em({
    // Two tiny beads hop up off each splat and fall back.
    id: 'splash', sub: true, space: 'world', maxParticles: 60, lifetime: [0.22, 0.3], size: [0.06, 0.08], speed: [0.3, 0.6], rate: 0,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 1.5, 0], gravity: 10, collision: land, sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
    render: sprite('disc', 1),
  }, (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  // Anticipation: a fat drop swells on the tip (rim under body under highlight).
  em({ id: 'catch_rim', phase: 'anticipation', lifetime: 0.1, size: 0.5, sizeOverLifetime: [[0, 0.2], [0.55, 1.2], [1, 1]], render: sprite('disc', 4) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'catch', phase: 'anticipation', lifetime: 0.1, size: 0.4, sizeOverLifetime: [[0, 0.2], [0.55, 1.2], [1, 1]], render: sprite('disc', 5) }, (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  em({ id: 'catch_hot', phase: 'anticipation', lifetime: 0.1, size: 0.3, rotation: 30, sizeOverLifetime: [[0, 0.2], [0.55, 1.2], [1, 1]], render: sprite('crescent', 6) }, (p) => bandsAt([[0, p[4], 1]])),
  // Travel: the coating ribbon, three nested bands.
  band('coat_rim', 0.4, 0.3, 0, (p) => bandsAt([[0, p[0], 0], [0.12, p[0], 1]])),
  band('coat', 0.3, 0.3, 1, (p) => bandsAt([[0, p[2], 0], [0.12, p[2], 1]])),
  band('coat_hot', 0.12, 0.18, 2, (p) => bandsAt([[0, p[3], 0], [0.16, p[3], 1]])),
  // Drops shed from the tip all along the swing.
  ...drop(KINDS[0]!, { phase: 'travel', loop: true, rate: 16, bursts: [], shape: { type: 'sphere', radius: 0.08 } }),
  ...drop(KINDS[1]!, { phase: 'travel', loop: true, rate: 10, bursts: [], shape: { type: 'sphere', radius: 0.08 } }),
  // Impact: bigger drops flung forward off the stopping tip.
  ...FLING.flatMap((k) => drop(k, { phase: 'impact', bursts: [{ time: 0, count: 1 }], maxParticles: 2 })),
  // The goo blob on the tip during the swing (re-born every frame so it rides the anchor).
  ...([['tip_rim', 0.46, 4, (p: Palette) => bandsAt([[0, p[0], 1]])], ['tip', 0.36, 5, (p: Palette) => bandsAt([[0, p[2], 1]])], ['tip_hot', 0.28, 6, (p: Palette) => bandsAt([[0, p[4], 1]])]] as const)
    .map(([id, size, order, look]) => em({ id, phase: 'travel', loop: true, lifetime: 0.04, size, rate: 30, maxParticles: 2, rotation: id === 'tip_hot' ? 30 : 0, render: sprite(id === 'tip_hot' ? 'crescent' : 'disc', order) }, look)),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p)]))]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'weapon_trail/drip',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
