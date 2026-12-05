// weather/snow, toon: snowfall over the whole view. Intro: the first flakes drift in; loop: bold hard flakes in two
// sizes (four-point stars and discs) fall in a slow sway, a few shards glint; outro: the fall thins out. Flakes keep a
// saturated blue mid value so they read on a light background (white flakes vanish there), while the near-white
// sparkles stay small. Idle intensity: small, low opacity, so it never hides gameplay. Numbers are art, tuned
// by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const ALL: Record<string, P> = {
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};
const pick = (...k: string[]): Record<string, P> => Object.fromEntries(k.map((x) => [x, ALL[x]!]));

const PALETTES = pick('ice');

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Each layer carries its colour as a function of the element palette; the default element is the base colour. */
function assemble(layers: Layer[], def: string) {
  const grads = (p: P) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!) })) as Emitter[],
  };
}

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 2.9;
const at = { anchor: 'source' as const, shape: { type: 'sphere' as const, radius: 1.9 }, space: 'world' as const, speed: 0 };
type Ph = 'intro' | 'loop' | 'outro';

/** One depth plane of the fall: `vy` fall speed, `size` flake size, `tex` and `ci` the colour band, `a` alpha, `rate` per second. */
type Plane = { id: string; vy: number; size: [number, number]; tex: 'star' | 'disc'; ci: number; a: number; rate: number; life: [number, number] };
const PLANES: Plane[] = [
  { id: 'far', vy: -1.0, size: [0.09, 0.14], tex: 'disc', ci: 2, a: 0.7, rate: 66, life: [1.1, 1.3] },
  { id: 'flakes', vy: -1.6, size: [0.18, 0.3], tex: 'star', ci: 1, a: 1, rate: 62, life: [1.0, 1.2] },
  { id: 'dots', vy: -1.8, size: [0.07, 0.12], tex: 'disc', ci: 2, a: 1, rate: 78, life: [0.9, 1.1] },
  { id: 'near', vy: -2.6, size: [0.3, 0.42], tex: 'star', ci: 1, a: 0.85, rate: 13, life: [0.7, 0.9] },
];

/**
 * Pre-warm: the intro already emits at the steady rate, plus one burst of flakes whose lives are cut short (as if they
 * had been falling for a while) that start at full size, so frame 1 shows a full field and the loop has no warm-up.
 */
function fall(phase: Ph): Layer[] {
  const loop = phase === 'loop';
  const intro = phase === 'intro';
  const mk = (pl: Plane, id: string, over: Partial<Layer>): Layer => ({
    ...at, shape: { type: 'sphere', radius: 1.75 }, id, phase, loop, maxParticles: 400,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, velocity: [0.15, pl.vy, 0],
    noise: { strength: 0.35, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
    lifetime: pl.life, size: pl.size, rate: phase === 'outro' ? 0 : pl.rate, bursts: [], rotation: [0, 90],
    sizeOverLifetime: [[0, 0], [0.12, 1], [0.85, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[pl.ci]!, pl.a]]), render: { mode: 'billboard', texture: pl.tex, blend: 'alpha', intensity: 1 },
    ...over,
  });
  const out = PLANES.map((pl) => mk(pl, `${pl.id}_${phase}`, {}));
  if (intro) {
    // Short-lived flakes at full size from frame 1: they die before the loop settles, so they add no bump to it.
    for (const pl of PLANES) out.push(mk(pl, `${pl.id}_warm`, { rate: 0, lifetime: [0.1, 1.2], bursts: [{ time: 0, count: Math.round(pl.rate * 1.3) }], sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]] }));
  }
  return out;
}

const layers: Layer[] = [
  ...fall('intro'),
  ...fall('loop'),
  ...fall('outro'),
  {
    // Glints: a few near-white shards on a dark backing-free mid band.
    ...at, id: 'glints', phase: 'loop', loop: true, maxParticles: 10, lifetime: [0.5, 0.7], size: [0.16, 0.24], rate: 5, bursts: [{ time: 0.1, count: 1 }],
    velocity: [0, -0.4, 0], rotation: [0, 360], shape: { type: 'sphere', radius: 1.3 },
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.6, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'weather/snow',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  ...assemble(layers, 'ice'),
});
