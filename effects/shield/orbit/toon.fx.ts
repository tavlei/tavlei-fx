// shield/orbit, toon: chunks of the element circling a unit as a barrier (defensive intensity). The loop is the whole
// effect, one orbit per period. Four chunks (ice shards / earth rocks) ride a tilted orbit round the waist: the front
// half dips toward the camera, the back half rises behind. Each half orbit is one particle per band thrown from one
// side to the other along a parabola (FXIR has gravity only on y, so the orbit is two arcs: up-curved in front,
// down-curved behind), fired by a hidden carrier at the side; in front the chunks are bigger and drawn over the orbit
// band, behind they are smaller and drawn under it, so they read as passing round the unit. A chunk is two stacked
// silhouettes of the rock-chip atlas: a dark ink outline and the body posterised into three flat facets (flat toon
// fills, the chip's grit never shows; the materials are per element, so each chunk band exists once per element).
// Under them a faint banded orbit band: a tilted flat ring, a muted fill edged by thin dark lines. Ice twinkles small
// frost stars round the orbit; earth sheds small grit that falls off the rocks. A prewarm (hidden seeds drop the two chunks that are half way round at the loop
// start) makes the first frame show the same steady state as the last, so the loop has no seam.
// Defensive tier: muted bands. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carried, carry, STEP, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
/** The tail of a curve from life fraction `f` on, re-timed to 0..1 (an aged copy's size curve). */
function tailCurve(c: Curve, f: number): Curve {
  const at = (x: number) => {
    for (let i = 1; i < c.length; i++) {
      const [t0, v0] = c[i - 1]!;
      const [t1, v1] = c[i]!;
      if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, at(f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
}

type Look = (p: Palette, el: string) => Gradient;
const LOOKS: Record<string, Look> = {};
const HIDDEN = flat('#000000', 0);
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter => {
  LOOKS[o.id] = look;
  return { anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o };
};
/** A flavour layer: shown only for the listed element, zero alpha for the rest. */
const only = (want: string, look: Look): Look => (p, el) => (el === want ? look(p, el) : look(p, el).map((k) => ({ ...k, a: 0 })));

// ---------------------------------------------------------------- orbit
/** Half period (s, a whole number of steps), period, orbit half width and the dip / rise of the arcs (m). */
const T = 0.8;
const P = 2 * T;
const R = 1.0;
const H = 0.3;
const N = Math.round(T / STEP);
/** Upward pull of the front arc (FXIR gravity points down, so it is negative), and the launch speeds: semi-implicit
 * Euler (velocity, then position, per step) lands the arc back on the centre line after exactly N steps. */
const G = (8 * H) / (T * T);
const VX = (2 * R) / T;
const VY = (G * STEP * (N + 1)) / 2;
type Arc = { side: 'front' | 'back'; start: Vec3; v: Vec3; g: number; size: Curve; order: number };
const ARCS: Record<'front' | 'back', Arc> = {
  // In front: left to right, dipping H below the centre, growing as it nears the camera.
  front: { side: 'front', start: [-R, 0, 0], v: [VX, -VY, 0], g: -G, size: [[0, 1], [0.25, 1.12], [0.5, 1.18], [0.75, 1.12], [1, 1]], order: 2 },
  // Behind: right to left, rising H above the centre, shrinking as it goes round the back.
  back: { side: 'back', start: [R, 0, 0], v: [-VX, VY, 0], g: G, size: [[0, 1], [0.25, 0.86], [0.5, 0.8], [0.75, 0.86], [1, 1]], order: -2 },
};

/** Rock-chip atlas (tools/textures/procedural/rock_chips.py, 4x4 grey chips): used for the angular silhouette only. */
const CHIPS = { file: 'textures/procedural/rock_chips.png' };
const frame = (f: number) => ({ cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: f });
type Family = { id: string; size: number; frame: number; turn: number };
/** Chunk families: two shapes, so neighbours differ. Rocks 0 and 2 are family a, rocks 1 and 3 family b. */
const FAMILIES: Family[] = [
  { id: 'a', size: 0.42, frame: 3, turn: 10 },
  { id: 'b', size: 0.36, frame: 11, turn: -35 },
];
/** Stacked silhouettes `[band, size ratio]`: a dark ink outline under the rock body. The body's chip shading is
 * posterised into three flat facets by its material (shade, body, lit), so the rock reads as flat-shaded planes. */
const BANDS: [band: 'ink' | 'rock', scale: number][] = [['ink', 1.2], ['rock', 1]];
/** Materials are per element (the ramp node has no per-element colour), so every chunk band exists once per element
 * and shows only for its own (zero alpha for the other). */
const ELS = Object.keys(RAMPS);
const MATERIALS = Object.fromEntries(ELS.flatMap((el) => {
  const p = RAMPS[el]!;
  const [shade, body, lit] = el === 'earth' ? [p[1], p[2], p[3]] : [p[1], p[2], p[4]];
  return [
    [`${el}_ink`, { nodes: [{ node: 'ramp' as const, input: 'alpha' as const, gradient: flat(p[0]) }] }],
    // Chip shading (linear luma) to three flat facets.
    [`${el}_rock`, { nodes: [{ node: 'ramp' as const, input: 'luma' as const, gradient: bandsAt([[0, mute(shade, 0.2), 1], [0.13, mute(body, 0.25), 1], [0.3, mute(lit, 0.2), 1]]) }] }],
  ];
}));
const chunkId = (el: string, f: Family, arc: Arc, band: string, tag = '') => `${arc.side}_${f.id}_${el}_${band}${tag}`;
/** One band of a chunk on one arc (a sub emitter): fixed throw, so every band of a chunk flies the same path. */
const chunk = (el: string, f: Family, arc: Arc, [band, scale]: (typeof BANDS)[number], aged?: { age: number }): Emitter => {
  const life = T + STEP; // one step of overlap with the next arc, so no frame shows a gap at the turn
  const age = aged?.age ?? 0;
  const v: Vec3 = [arc.v[0], arc.v[1] - arc.g * age, 0];
  return em({
    id: chunkId(el, f, arc, band, aged ? '_pre' : ''), sub: true, maxParticles: 3, lifetime: life - age, size: f.size * scale, bursts: [{ time: 0, count: 1 }],
    velocity: v, gravity: arc.g, rotation: f.turn, sizeOverLifetime: aged ? tailCurve(arc.size, age / life) : arc.size,
    textureSheet: frame(f.frame),
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: `${el}_${band}`, order: arc.order + (band === 'ink' ? 0 : 1) },
  }, only(el, () => flat('#ffffff')));
};
const allBands = (f: Family, arc: Arc, aged?: { age: number }) => ELS.flatMap((el) => BANDS.map((b) => chunk(el, f, arc, b, aged)));
/** Carriers (hidden): fly from the anchor to `at` in CL s and fire `subs` there at `times` (s from the loop start). */
const CL = 0.05;
const seed = (id: string, at: Vec3, times: number[], subs: string[], loop = true): Emitter => em({
  id, phase: 'loop', loop, maxParticles: times.length + 1, lifetime: CL, size: 0.01, velocity: carry(at, CL),
  bursts: times.map((time) => ({ time, count: 1 })), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
}, () => HIDDEN);

// Schedule (s from the loop start): rock j starts its front arc at j*T/2 and its back arc T later.
// Family a (rocks 0, 2): front at 0 and T, back at T and 0. Family b (rocks 1, 3): front and back at T/2 and 3T/2.
const TIMES: Record<string, number[]> = { a: [0, T], b: [T / 2, (3 * T) / 2] };
const orbit: Emitter[] = FAMILIES.flatMap((f) => (['front', 'back'] as const).flatMap((side) => {
  const arc = ARCS[side];
  const subs = allBands(f, arc);
  return [seed(`${side}_${f.id}_seed`, arc.start, TIMES[f.id]!, subs.map((s) => s.id)), ...subs];
}));
/** Prewarm: at the loop start the two family-b rocks are half way round (one in front, one behind); seeds drop aged
 * copies where they are, with the speed they have there. */
const AGE = T / 2;
const prewarm: Emitter[] = (['front', 'back'] as const).flatMap((side) => {
  const arc = ARCS[side];
  const off = carried(arc.v, AGE, arc.g);
  const at: Vec3 = [arc.start[0] + off[0], arc.start[1] + off[1], 0];
  const subs = allBands(FAMILIES[1]!, arc, { age: AGE });
  return [seed(`${side}_pre_seed`, at, [0], subs.map((s) => s.id), false), ...subs];
});

// ---------------------------------------------------------------- orbit band, glow
/** The orbit band: a flat ring tilted toward the camera (front edge down) so it lies along the chunks' path. One
 * particle per period, re-born as the last dies: no seam. */
const TILT = 14;
/** Plain white texture: the ring mesh's uvs run along it, so a disc mask would draw only part of the band. */
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const band = (id: string, inner: number, outer: number, order: number, look: Look, turn = 0): Emitter => em({
  id, phase: 'loop', loop: true, lifetime: P, size: 1, bursts: [{ time: 0, count: 1 }], rotation3d: [TILT, turn, 0], space: 'local',
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: SOLID, blend: 'alpha', intensity: 1, cull: 'none', order },
}, look);

const extras: Emitter[] = [
  // One fat band along the orbit, edged by thin dark lines so it reads on a light background too. The three rings
  // do not overlap (coplanar meshes would z-fight).
  band('band_wide', R * 0.875, R * 1.105, -1, (p) => flat(mute(p[1], 0.3), 0.45)),
  band('band_in', R * 0.85, R * 0.875, 0, (p) => flat(mute(p[1], 0.25), 0.8)),
  band('band_out', R * 1.105, R * 1.13, 0, (p) => flat(mute(p[1], 0.25), 0.8)),
  // Ice: small frost stars twinkle round the orbit.
  em({
    id: 'frost', phase: 'loop', loop: true, maxParticles: 10, lifetime: [0.35, 0.5], size: [0.1, 0.15], rate: 9,
    shape: { type: 'circle', radius: R * 1.05 }, velocity: [0, 0.15, 0], rotation: [-15, 15],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.2], [0.45, 0.9], [1, 0]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }, only('ice', (p) => bandsAt([[0, p[4], 1], [0.35, mute(p[3], 0.2), 1], [0.7, mute(p[2], 0.2), 1]]))),
  // Earth: grit crumbles off the rocks and falls.
  em({
    id: 'grit', phase: 'loop', loop: true, maxParticles: 14, lifetime: [0.4, 0.55], size: [0.07, 0.1], rate: 14,
    shape: { type: 'circle', radius: R * 1.0 }, velocity: [0, -0.2, 0], gravity: 4, rotation: [0, 360],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [0.8, 1], [1, 0]], render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, material: 'earth_ink', order: 3 },
  }, only('earth', () => flat('#ffffff'))),
];

const emitters: Emitter[] = [...extras, ...orbit, ...prewarm];
const look = (p: Palette, el: string): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p, el)]));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));

export default defineEffect({
  id: 'shield/orbit',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  materials: MATERIALS,
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.ice![e.id]! })),
});
