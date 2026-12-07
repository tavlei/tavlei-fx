// weapon_trail/rune, toon: an enchanted swing that writes glyphs into the air. Anticipation: a banded element star
// catches on the tip with a scale pop. Travel: the tip rides the rig's arc from `from` to `to` as a banded star with a
// slim three-band ribbon (FXIR trail) behind it; every ~0.06 s the tip stamps a glyph on its path, cycling three
// simple bold rune strokes: a chevron <, a bar and a V. Each stroke is a tapered brush mark (a stretched disc
// drawn as three nested bands of the same length: a dark outline, the element body and a near-white core line) that
// pops in, drifts slowly back along the path (the script scrolls) and cools from hot to dim before it shrinks out; the
// first glyphs go out first, so the script fades along the swing. Small star motes rise off the marks. Impact: a small
// banded burst where the tip stops. Fire and ice from their taxonomy ramps. Basic tier. Numbers are art, tuned by eye
// on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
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
  { name: 'dissipation' as const, start: 0.55, end: 0.92 },
];
const DURATION = 0.92;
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
type Tex = 'disc' | 'star';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

// ---------------------------------------------------------------- glyphs
/** Stroke length (m) and drift speed (m/s). The drift only sets the stroke's axis (and scrolls it slowly). */
const STROKE = 0.24;
const DRIFT = 0.04;
/** Nested bands `[part, width, order]`: every band has the same length (stretch chosen per width), so the wider dark
 * band shows on both sides of the body and the core line runs down its middle. */
const BANDS: [string, number, number][] = [['rim', 0.085, 3], ['body', 0.058, 4], ['core', 0.026, 5]];
const BAND_LOOK: Record<string, Look> = {
  // Hot when written, cooling to dim; each band cuts out at the end, so a shrunk stroke never lingers as a hairline.
  rim: (p) => bandsAt([[0, p[0], 1], [0.92, p[0], 0]]),
  body: (p) => bandsAt([[0, p[3], 1], [0.55, p[2], 1], [0.92, p[2], 0]]),
  core: (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1], [0.9, p[3], 0]]),
};
const GLYPH_SIZE: Curve = [[0, 0.6], [0.08, 1.3], [0.18, 1], [0.78, 0.95], [1, 0.2]];
/** A glyph lives as long as the ribbon under it (RIBBON), so the script goes out with the band it is written on. */
const RIBBON = 0.38;
const GLYPH_LIFE = RIBBON;
/** A stroke's direction (unit, head toward its vertex); its tail reaches back along -dir. */
const norm = (x: number, y: number): Vec3 => { const l = Math.hypot(x, y); return [x / l, y / l, 0]; };
/** Glyph kinds: strokes whose heads meet at the stamp point. K: a chevron opening right (<); I: a bar through the
 * point (two strokes back to back); V: a chevron opening up. */
const GLYPHS: [string, Vec3[]][] = [
  ['k', [norm(-1, -0.75), norm(-1, 0.75)]],
  ['i', [norm(0, 1), norm(0, -1)]],
  ['v', [norm(0.7, -1), norm(-0.7, -1)]],
];
/** Stamp times in travel (s): one glyph every STAMP s, cycling the kinds. */
const STAMP = 0.06;
const STAMPS = Array.from({ length: 6 }, (_, i) => 0.04 + i * STAMP);
const glyphs: Emitter[] = GLYPHS.flatMap(([kind, dirs], g) => {
  const times = STAMPS.filter((_, i) => i % GLYPHS.length === g);
  const len = kind === 'i' ? STROKE * 0.62 : STROKE;
  return dirs.flatMap((d, s) => BANDS.map(([part, w, order]) => em({
    id: `glyph_${kind}${s}_${part}`, phase: 'travel', space: 'world', maxParticles: 3, lifetime: GLYPH_LIFE, size: w,
    velocity: [d[0] * DRIFT, d[1] * DRIFT, 0], bursts: times.map((time) => ({ time, count: 1 })),
    sizeOverLifetime: GLYPH_SIZE,
    render: { mode: 'stretched' as const, stretch: (len - w) / DRIFT, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
  }, BAND_LOOK[part]!)));
});

// ---------------------------------------------------------------- blade ribbon
/** The band the script is written on: a ribbon riding the tip (FXIR trail), even width, peeling from its tail. */
const band = (id: string, size: number, len: number, order: number, c: (p: Palette) => string): Emitter => {
  const life = SWING + len;
  // Hidden for its first ~0.05 s (a ribbon of a few records folds into a bow tie).
  const look: Look = (p) => bandsAt([[0, c(p), 0], [0.05 / life, c(p), 1]]);
  return em({
    id, phase: 'travel', lifetime: life, size,
    // After the stop the whole band thins as it peels, so its stopped end never shows as a square cut.
    sizeOverLifetime: [[0, 1], [SWING / life, 1], [(SWING + 0.6 * len) / life, 0.45], [1, 0.1]],
    trail: { lifetime: len / life, width: [[0, 0.06], [0.14, 1], [0.7, 0.85], [1, 0.08]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  }, look);
};
/** The element star on the tip during the swing (re-born every frame so it rides the anchor). */
const tip = (id: string, size: number, order: number, look: Look): Emitter =>
  em({ id, phase: 'travel', loop: true, lifetime: 0.04, size, rate: 30, maxParticles: 2, rotation: 45, render: sprite('star', order) }, look);

const emitters: Emitter[] = [
  em({ id: 'catch_back', phase: 'anticipation', lifetime: 0.1, size: 0.62, sizeOverLifetime: [[0, 0.6], [0.45, 1.3], [1, 1]], render: sprite('star', 6) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'catch', phase: 'anticipation', lifetime: 0.1, size: 0.48, sizeOverLifetime: [[0, 0.6], [0.45, 1.3], [1, 1]], render: sprite('star', 7) }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
  band('ribbon_back', 0.5, RIBBON, 0, (p) => p[0]),
  band('ribbon', 0.4, RIBBON, 1, (p) => p[1]),
  ...glyphs,
  em({
    // Star motes rising off the fresh marks.
    id: 'motes', phase: 'travel', loop: true, lifetime: [0.3, 0.4], size: [0.09, 0.12], speed: [0.2, 0.5], rate: 18, maxParticles: 12, bursts: [],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.7, 0], rotation: [0, 45],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.4, 1], [1, 0]], render: sprite('star', 6),
  }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
  tip('tip_back', 0.6, 6, (p) => bandsAt([[0, p[0], 1]])),
  tip('tip', 0.46, 7, (p) => bandsAt([[0, p[3], 1]])),
  tip('tip_hot', 0.24, 8, (p) => bandsAt([[0, p[4], 1]])),
  em({ id: 'burst_back', phase: 'impact', lifetime: 0.14, size: 0.85, rotation: 45, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0]], render: sprite('star', 7) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'burst', phase: 'impact', lifetime: 0.13, size: 0.66, rotation: 45, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0]], render: sprite('star', 8) }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p)]))]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'weapon_trail/rune',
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
