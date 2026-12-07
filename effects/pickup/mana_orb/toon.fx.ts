// pickup/mana_orb, toon: a mana orb to collect, and the confirmation when it is collected. Loop (idle): a small round
// orb floats and bobs (rises, hangs at the top, sinks, one bob per beat), a solid banded mass (dark rim band, a wide
// body, a light band, a small near-white core) inside a two-step pale halo that blurs its edge without a smooth
// gradient. Arcane: a crescent ribbon spins round it in toon steps and sparkle stars twinkle up off it. Water: a flat
// ripple ring spreads out from it on every beat and droplets bead up and fall back. Idle tier: small, low saturation.
// Proc (collect): the banded orb swells once and settles, a short stretched streak rises off its top edge, a hard ring
// snaps inward round it, and its motes streak up off it and fade within a frame or two of the orb. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
} satisfies Record<string, Palette>;
type El = keyof typeof RAMPS;

/** Idle tier: every colour mixed `k` of the way toward its own grey (luma), so it stays below damage effects. */
function desat(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const pal = (el: El): Palette => RAMPS[el].map((h) => desat(h, 0.28)) as unknown as Palette;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer that only one element shows: its own bands there, fully transparent elsewhere. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

const LOOP_END = 2.0;
/** One bob per beat: every band copy is born at the bottom, rises, hangs and sinks back with one velocity and gravity,
 * so the whole orb moves as one piece and a copy dies where the next is born (no seam). BOB_H is the rise in metres. */
const BEAT = 1.0;
const BOB_H = 0.1;
const BOB_G = (8 * BOB_H) / (BEAT * BEAT);
const BOB_V = (BOB_G * BEAT) / 2;
/** A small squash at the bottom of each bob (rest size at birth and death, so the hand-over is invisible). */
const BOB_SIZE: [number, number][] = [[0, 1], [0.08, 1.05], [0.25, 1], [0.75, 1], [0.92, 1.05], [1, 1]];
const SWIRL_STEPS = 12;
const SWIRL_STEP = LOOP_END / SWIRL_STEPS;

/** One band of the orb body (or its halo): one bobbing copy per beat, a hair of overlap at rest size. */
const band = (id: string, size: number, color: string, a = 1, order = 0): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT + 0.01, speed: 0, size, rate: 1 / BEAT,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, BOB_V, 0], gravity: BOB_G,
  colorOverLifetime: bandsAt([[0, color, a]]), sizeOverLifetime: BOB_SIZE,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** Collect: a copy of one orb band that bobs with the loop orb, swells once (the scale pop) and settles back to the
 * loop orb's own size before it dies, so frame 1 already shows the banded orb with its bright core. */
const popBand = (id: string, size: number, color: string, order: number): Emitter => ({
  ...band(id, size, color, 1, order), phase: 'proc', loop: false, maxParticles: 1, lifetime: 0.34, rate: 0,
  sizeOverLifetime: [[0, 1.1], [0.15, 1.32], [0.45, 1.22], [0.8, 1.04], [1, 1]],
});

const build = (el: El): Emitter[] => {
  const p = pal(el);
  return [
    // Halo: two pale flat steps behind the orb (the idle tier's blurry edge, no smooth gradient).
    band('halo_out', 0.9, p[2], 0.05, -1),
    band('halo_in', 0.72, p[2], 0.1, -1),
    // Arcane: a crescent ribbon behind the orb spins one turn per loop in toon steps (one copy per step at the next
    // angle, each held two steps, the older half a faded ghost). It stays put while the orb bobs inside it.
    ...Array.from({ length: SWIRL_STEPS }, (_, k): Emitter => ({
      id: `swirl_${k}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: SWIRL_STEP * 2, speed: 0, size: 0.64, rate: 0, bursts: [{ time: k * SWIRL_STEP, count: 1 }],
      shape: { type: 'point' }, space: 'local', rotation: -k * (360 / SWIRL_STEPS),
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[2], 1], [0.5, p[1], 0.5]])),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: -1 },
    })),
    // Water: a flat ripple ring spreads out round the orb on each beat and fades in steps.
    {
      id: 'ripple', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT * 1.2, speed: 0, size: 1.1,
      rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, -0.04, 0],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[3], 0.9], [0.35, p[2], 0.7], [0.7, p[2], 0.3], [0.85, p[2], 0]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 0.7], [0.6, 1], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    },
    // Orb body, back to front: dark rim band (reads on light ground), saturated body, light band, core.
    band('rim', 0.5, p[1]),
    band('body', 0.42, p[2]),
    band('light', 0.27, p[3]),
    band('core', 0.12, p[4]),
    // Arcane motes: sparkle stars float up off the orb, twinkle bigger once and step down in value.
    {
      id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
      lifetime: [0.8, 1.1], speed: [0.05, 0.15], size: [0.08, 0.11], rate: 5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.35, 0], rotation: [0, 45],
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.3], [0.3, 1], [0.75, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    },
    // Arcane: a few larger stars rise slowly off the orb, so it reads at gameplay distance (still idle-tier pale).
    {
      id: 'stars_big', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [1.1, 1.4], speed: [0.03, 0.08], size: [0.19, 0.23], rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.24 }, space: 'world', velocity: [0, 0.42, 0], rotation: [0, 45],
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.65, p[2], 0.85], [0.85, p[1], 0.6]])),
      sizeOverLifetime: [[0, 0.2], [0.12, 1.2], [0.25, 1], [0.7, 0.85], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 },
    },
    // Water: a few larger bubbles rise slowly off the orb (hard rings, light band to body band).
    {
      id: 'bubbles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [1.1, 1.4], speed: [0.03, 0.08], size: [0.13, 0.16], rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.24 }, space: 'world', velocity: [0, 0.42, 0],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]])),
      sizeOverLifetime: [[0, 0.2], [0.12, 1.15], [0.25, 1], [0.8, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 7 },
    },
    // Water motes: droplets bead up off the orb and fall back.
    {
      id: 'droplets', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
      lifetime: [0.6, 0.8], speed: [0.1, 0.25], size: [0.045, 0.065], rate: 6, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [0, 0.9, 0], gravity: 2.4,
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.3, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    },
    // Collect: the orb swells once as the same banded orb (rim, body, light band, bright core) and settles back.
    popBand('pop_rim', 0.5, p[1], 3),
    popBand('pop_body', 0.42, p[2], 4),
    popBand('pop_light', 0.27, p[3], 5),
    popBand('pop_core', 0.12, p[4], 6),
    // Collect: a short streak rises off the orb top toward the player (a dark band behind a light one), then fades.
    {
      id: 'zip_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.3, speed: 0, size: 0.28, rate: 0, bursts: [{ time: 0.1, count: 1 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 2.2, 0],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.75, p[1], 0.5]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
    },
    {
      id: 'zip', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.3, speed: 0, size: 0.18, rate: 0, bursts: [{ time: 0.1, count: 1 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 2.2, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.75, p[3], 0.5]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 8 },
    },
    // Collect: a hard ring snaps inward where the orb was.
    {
      id: 'ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.22, speed: 0, size: 1.0, rate: 0, bursts: [{ time: 0.04, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[3], 1], [0.8, p[4], 1]]),
      sizeOverLifetime: [[0, 1.1], [0.6, 0.45], [1, 0.2]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
    },
    // Collect: motes streak up after it and step down in value.
    {
      id: 'streaks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
      lifetime: [0.26, 0.32], speed: [0.1, 0.3], size: [0.05, 0.08], rate: 0, bursts: [{ time: 0.1, count: 8 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.5, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.6, p[2], 1], [0.8, p[2], 0.45]]),
      sizeOverLifetime: [[0, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
    },
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/mana_orb',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries((Object.keys(RAMPS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('arcane'),
});
