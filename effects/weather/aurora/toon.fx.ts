// weather/aurora, toon (arcane, ice; idle): slow waving curtains of coloured light high in the sky, over the top of the
// view, behind gameplay. A curtain is a row of vertical rays along a wavy line: each ray is a tapered streak, fat on
// the curtain's lower edge and thinning up into the sky, in two flat bands (a wide, darker back ray that keeps the
// curtain readable on a light sky, a narrower pale ray in front, the brightest value). Rays pop in (a small scale
// overshoot), hold, lean and sway a little on a slow noise (the wave), then thin out over several frames while new ones
// pop in beside them, so the curtain shimmers. In front, the element's flavour: an arcane sparkle field (twinkling
// stars) or ice snowflakes that drift down out of the curtain. Idle tier: muted colours, low alpha, small parts.
// Intro: the curtain fills in; loop: steady rates whose count per loop period is a whole number, every ray alike, so
// the loop has no seam; outro: nothing new, the last rays thin out. Numbers are art, tuned by eye on the factory
// renders; none is a target.
//
// Rays sit where invisible carriers die (`carry`): one carrier slot per point along the curtain line, firing the shared
// ray layers there.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'arcane' | 'ice';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Idle tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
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
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.8;
const P = 4; // loop period
const LOOP_END = INTRO + P;
const END = LOOP_END + 1.0;

/** Source (rig `point`); the curtain line: SLOTS points across the view, lower edge waving round CURTAIN_Y. */
const SRC = [0, 1, 0] as const;
const SLOTS = 13;
const X0 = 1.75;
const CURTAIN_Y = 1.95;
const Z = -0.5;
const lineAt = (k: number): [number, number, number] => {
  const x = -X0 + (2 * X0 * k) / (SLOTS - 1);
  return [x, CURTAIN_Y + RAY_LEN + 0.22 * Math.sin(2.3 * x + 0.6), Z];
};
const CL = 0.05; // carrier life (three steps)

/** Rays rise a little with a slow lean: the head (thin end of `streak`) on top, the fat end trailing down on the
 * curtain's lower edge; spawned RAY_LEN over the edge. length = size + speed * stretch. */
const RAY_V: [number, number, number] = [0.015, 0.1, 0];
const RAY_SPEED = Math.hypot(RAY_V[0], RAY_V[1]);
const RAY_LEN = 0.72;
const RAY_LIFE: [number, number] = [1.1, 1.5];
const SWAY = { strength: 0.03, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 as const };
/** Pop in with a small overshoot, hold, thin out over the last fifth of the life. */
const RAY_POP: [number, number][] = [[0, 0.2], [0.1, 1.15], [0.2, 1], [0.78, 1], [1, 0]];

const RATE = 3; // rays per slot per second: 12 per loop period
const ray = (id: string, size: number, order: number, texture: 'streak' | 'disc' = 'streak', len = RAY_LEN): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 90, lifetime: RAY_LIFE, speed: 0, size, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: RAY_V, noise: SWAY,
  colorOverLifetime: HIDDEN, sizeOverLifetime: RAY_POP,
  render: { mode: 'stretched', stretch: (len - size) / RAY_SPEED, texture, blend: 'alpha', intensity: 1, order },
});

/** A carrier slot: flies from the source to its point on the curtain and fires the ray layers there. */
const carrier = (id: string, phase: 'intro' | 'loop', k: number, subs: string[], rate: number, burst: number): Emitter => {
  const at = lineAt(k);
  return {
    id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 6, lifetime: CL, speed: 0, size: 0.01, rate,
    bursts: burst > 0 ? [{ time: 0, count: burst }] : [], shape: { type: 'circle', radius: 0.14 }, space: 'world',
    velocity: carry([at[0] - SRC[0], at[1] - SRC[1], at[2] - SRC[2]], CL), colorOverLifetime: HIDDEN,
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
};

const RAYS = ['ray_back', 'ray'];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const back = mute(p[1], 0.2);
  const body = mute(p[2], 0.35);
  const pale = mute(p[3], 0.3);
  return [
    // Carriers: ray slots along the curtain line.
    ...Array.from({ length: SLOTS }, (_, k) => [
      carrier(`slot${k}_in`, 'intro', k, RAYS, RATE, 2),
      carrier(`slot${k}`, 'loop', k, RAYS, RATE, 0),
    ]).flat(),
    // Rays: dark wide back band, pale front band.
    { ...ray('ray_back', 0.38, -1), colorOverLifetime: bandsAt([[0, back, 0.2], [0.12, back, 0.5], [0.7, back, 0.25]]) },
    { ...ray('ray', 0.22, 0), colorOverLifetime: bandsAt([[0, body, 0.1], [0.12, pale, 0.4], [0.45, body, 0.3], [0.75, body, 0.12]]) },
  ];
};

/** Sparkle field and snowflakes spread over the curtain band: carriers fire them across the line. */
const flavour = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const pale = mute(p[3], 0.3);
  const fl: Emitter[] = [
    {
      id: 'twinkle', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.5, 0.8], speed: 0, size: [0.05, 0.08],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.35 }, space: 'world', rotation: [0, 45],
      velocity: [0, 0.1, 0],
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, pale, 0.5], [0.15, p[4], 0.9], [0.5, pale, 0.6]])),
      sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
    {
      id: 'flake', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [1.4, 1.8], speed: 0, size: [0.06, 0.09],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.3 }, space: 'world', rotation: [0, 360],
      velocity: [0, -0.22, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: only(el, 'ice', bandsAt([[0, pale, 0.4], [0.12, p[4], 0.85], [0.6, pale, 0.7]])),
      sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.85, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  ];
  const subs = ['twinkle', 'flake'];
  return [
    ...[0, 2, 4, 6, 8].flatMap((k) => [
      carrier(`fslot${k}_in`, 'intro', k, subs, 1, 1),
      carrier(`fslot${k}`, 'loop', k, subs, 1, 0),
    ]),
    ...fl,
  ];
};

const all = (el: El): Emitter[] => [...build(el), ...flavour(el)];

const ELS: El[] = ['arcane', 'ice'];
const grads = (el: El) => Object.fromEntries(all(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/aurora',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: all('arcane'),
});
