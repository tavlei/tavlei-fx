// weapon_trail/motion_blur, toon: the smear of a very fast swing, drawn as one solid cartoon crescent, not as an
// element. Anticipation: a glint pops on the tip from frame 1. Travel: the tip rides the rig's arc from `from` to `to` in
// a quarter of a second and a crescent ribbon (FXIR trail) sweeps behind it: nested opaque bands on the tip path, a dark
// outline band, the mid body, a light inner band and a near-white edge;
// a full blunt blade edge at the head, widest a third back, tapered at the tail. Impact: as the swing stops a few short dashes shoot
// straight out of the tip. Dissipation: the tip has stopped, so the ribbon retracts into it tail first at full width
// (no thinning into hairlines) and the head shrinks out last. Physical and wind from their ramps, neutral as a cool
// slate ramp. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral as a cool slate ramp. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  neutral: ['#1e2430', '#3c4658', '#66768e', '#a8b6ca', '#eef2f8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.06 },
  { name: 'travel' as const, start: 0.06, end: 0.31 },
  { name: 'impact' as const, start: 0.31, end: 0.35 },
  { name: 'dissipation' as const, start: 0.35, end: 0.62 },
];
const DURATION = 0.62;
const SWING_HEIGHT = 1.0;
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
const sprite = (texture: 'star' | 'disc', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order });

/** A smear ribbon: one particle riding the tip (local space) drawing a ribbon of `len` s, full width at the head (the
 * newest record always draws at the particle's size, so a narrow head twists into a flap), widest a third back,
 * tapered at the tail. After the swing the tip stops, so the ribbon retracts into it (oldest records
 * expire): the crescent wipes away tail first at full width and never thins into hairlines; it shrinks only at the end.
 */
const LEN = 0.24;
const LIFE = SWING + LEN;
function smear(id: string, o: { size: number; len?: number; order: number }, look: Look): Emitter {
  const len = o.len ?? LEN;
  return em({
    id, phase: 'travel', lifetime: LIFE, size: o.size,
    trail: { lifetime: len / LIFE, width: [[0, 0.9], [0.3, 1], [0.75, 0.75], [1, 0.12]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [(SWING + LEN * 0.55) / LIFE, 1], [1, 0]],
    render: sprite('disc', o.order),
  }, look);
}
/** Hidden for the first ~0.02 s of the ribbon (a ribbon of a few records folds), then one flat opaque band. */
const shown = (color: string): Gradient => bandsAt([[0, color, 0], [0.05, color, 1]]);

/** The crescent, back to front: a dark outline band (reads on the light background), the mid body, a light inner band,
 * a near-white edge, all on the tip path so they nest as one solid toon crescent. Every band is opaque (no translucent haze), so edges stay hard. */
const fan = [
  smear('rim', { size: 0.78, order: 0 }, (p) => shown(p[0])),
  smear('body', { size: 0.64, order: 1 }, (p) => shown(p[2])),
  smear('inner', { size: 0.4, order: 2, len: LEN * 0.9 }, (p) => shown(p[3])),
  smear('edge', { size: 0.16, order: 4, len: LEN * 0.8 }, (p) => shown(p[4])),
];

const emitters: Emitter[] = [
  ...fan,
  // Anticipation: a glint pops on the tip at once (frame 1) and shrinks into the crescent head.
  em({ id: 'glint_back', phase: 'anticipation', lifetime: 0.12, size: 0.8, rotation: 0, sizeOverLifetime: [[0, 0.7], [0.25, 1.25], [0.6, 0.9], [1, 0]], render: sprite('star', 5) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'glint', phase: 'anticipation', lifetime: 0.12, size: 0.6, rotation: 0, sizeOverLifetime: [[0, 0.7], [0.25, 1.25], [0.6, 0.9], [1, 0]], render: sprite('star', 6) }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  // Impact: short dashes overshoot straight out of the tip in the swing direction (aimed: local +X), shrinking out.
  em({
    id: 'dash_back', phase: 'impact', aim: true, lifetime: 0.14, size: 0.14, speed: [0.2, 0.5], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 5),
  }, (p) => bandsAt([[0, p[0], 1]])),
  em({
    id: 'dash', phase: 'impact', aim: true, lifetime: 0.14, size: 0.07, speed: [0.2, 0.5], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 6),
  }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p)]))]));
const BASE = ELEMENTS.physical!;

export default defineEffect({
  id: 'weapon_trail/motion_blur',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
