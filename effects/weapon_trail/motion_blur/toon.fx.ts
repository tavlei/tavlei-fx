// weapon_trail/motion_blur, toon: the smear of a very fast swing, drawn as cartoon speed lines, not as an element.
// Anticipation: a small glint winks on the tip. Travel: the tip rides the rig's arc from `from` to `to` in a quarter of a
// second and a fan of thin banded arcs sweeps behind it: a bright edge line on the tip path (a dark band under a
// near-white core) and speed lines scattered across a band around it (each one particle riding the tip at a fixed
// spawn offset and drawing a ribbon, FXIR trail, so the lines are parallel arcs, dark ones and light ones, so the fan
// is banded on either background). Wider translucent haze bands fill the gaps, so the fan reads as one blurred sheet with crisp speed lines in
// it, thin and pointed at the tip, widest a third of the way back, thinning to the tail, the
// edge line on the tip path the brightest and longest-lived. Small flecks (dust, debris) / leaf scraps (wind) are
// flung off the outer edge. Impact: as the swing stops a few short dashes overshoot past the tip. Dissipation: the
// whole fan collapses thin in a few frames, outer lines first, and the flecks tumble out last. Physical and wind from
// their ramps. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** A smear ribbon: particles riding the tip (a local trail keeps the spawn offset from the shape, so a `circle` spawn
 * gives parallel arcs beside the tip path) drawing a ribbon of `len` s, pointed at the head, widest a third back, thin
 * at the tail. It collapses to nothing from `fade` (life fraction) on, after the swing. */
const LIFE = SWING + 0.1;
function smear(id: string, o: { size: number; len: number; fade: number; order: number; count?: number; spread?: number }, look: Look): Emitter {
  return em({
    id, phase: 'travel', lifetime: LIFE, size: o.size, maxParticles: o.count ?? 1, bursts: [{ time: 0, count: o.count ?? 1 }],
    shape: o.spread ? { type: 'circle', radius: o.spread } : { type: 'point' },
    trail: { lifetime: o.len / LIFE, width: [[0, 0.1], [0.2, 0.7], [0.4, 1], [0.75, 0.6], [1, 0.08]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    sizeOverLifetime: [[0, 1], [o.fade, 1], [Math.min(0.97, o.fade + 0.12), 0.35], [1, 0]],
    render: sprite('disc', o.order),
  }, look);
}
/** Hidden for the first ~0.03 s of the ribbon (a ribbon of a few records folds), then one flat band. */
const shown = (color: string, a: number): Gradient => bandsAt([[0, color, 0], [0.06, color, a]]);

/** The fan, back to front: translucent haze bands (alpha is linear-light coverage) that blur into one sheet, thin
 * speed lines scattered across it (dark ones and light ones, so the sheet is banded on either background), and the
 * bright edge line on the tip path itself (dark band, near-white core), which lives longest. */
const fan = [
  smear('haze', { size: 0.13, len: 0.2, fade: 0.68, order: 0, count: 5, spread: 0.4 }, (p) => shown(p[2], 0.3)),
  smear('lines_dark', { size: 0.045, len: 0.2, fade: 0.66, order: 1, count: 5, spread: 0.42 }, (p) => shown(p[1], 1)),
  smear('lines_light', { size: 0.04, len: 0.21, fade: 0.7, order: 1, count: 5, spread: 0.36 }, (p) => shown(p[3], 1)),
  smear('edge_back', { size: 0.16, len: 0.23, fade: 0.78, order: 2 }, (p) => shown(p[1], 1)),
  smear('edge', { size: 0.08, len: 0.23, fade: 0.78, order: 2 }, (p) => shown(p[4], 1)),
];

const emitters: Emitter[] = [
  ...fan,
  // Flecks flung off the outer edge: short tumbling streaks carried along the swing, slowing, falling a little.
  em({
    id: 'flecks', phase: 'travel', loop: true, lifetime: [0.25, 0.36], size: [0.06, 0.09], speed: [0.3, 0.8], rate: 34, maxParticles: 16, bursts: [],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [1.6, 0.6, 0], gravity: 4,
    noise: { strength: 1.2, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.6, 1], [1, 0]], render: streak(0.06, 3),
  }, (p) => bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]])),
  // Anticipation: a small glint winks on the tip.
  em({ id: 'glint_back', phase: 'anticipation', lifetime: 0.15, size: 0.32, rotation: 0, sizeOverLifetime: [[0, 0.2], [0.3, 1.3], [0.6, 0.9], [1, 0]], render: sprite('star', 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'glint', phase: 'anticipation', lifetime: 0.15, size: 0.22, rotation: 0, sizeOverLifetime: [[0, 0.2], [0.3, 1.3], [0.6, 0.9], [1, 0]], render: sprite('star', 4) }, (p) => bandsAt([[0, p[4], 1]])),
  // Impact: short dashes overshoot past the tip in the swing direction (aimed: local +X), shrinking out.
  em({
    id: 'dash_back', phase: 'impact', aim: true, lifetime: 0.14, size: 0.12, speed: [0.4, 1], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 3),
  }, (p) => bandsAt([[0, p[1], 1]])),
  em({
    id: 'dash', phase: 'impact', aim: true, lifetime: 0.14, size: 0.06, speed: [0.4, 1], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 4),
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
