// weather/fog, realistic (neutral; idle): low, layered ground fog rolling across the whole view. Dense banks lie on the
// floor at many depths (spawned in a wide volume, dropped to the ground in a blink while hidden, then drifting sideways);
// thin pale wisps lift slowly off their tops; a far, slow veil of long streaks reaches the top of the view. Parallax:
// three speeds, far veil slow, banks mid, a low near drift of pale strands fast. Rhythm: twice per loop period a
// rolling swell of extra banks thickens the fog and thins out again, so the loop breathes instead of standing still.
// Value: every vapour sprite takes its colour from its own coverage (material ramp on alpha): a dark slate core
// (#424e64) where it is dense, lighter slate toward its thin edges (#a4afbf), so the banks have a shadowed body and
// bright rims on dark and light ground alike. A slow warp gives every bank a ragged edge, never discs or rings.
// Alpha stays low: the fog sets the mood and gameplay stays readable through it (idle).
// Loop: steady rates plus swells that repeat every period (loop bursts), so frames one period apart match. Intro: a
// prewarm burst of every steady layer with lifetimes spread over the whole life and no fade-in, so the first frame
// already looks like settled fog. Outro: the fog keeps drifting at the loop rate.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Coverage -> colour: thin edges light slate, dense cores dark slate (keys sit at the low alphas the fog uses). */
const FOG_RAMP: Gradient = [
  { t: 0, color: '#a4afbf', a: 1 },
  { t: 0.08, color: '#7e8a9e', a: 1 },
  { t: 0.18, color: '#5a667c', a: 1 },
  { t: 0.3, color: '#424e64', a: 1 },
  { t: 1, color: '#36404f', a: 1 },
];
/** Wisps: lighter all through (thin vapour). */
const WISP_RAMP: Gradient = [
  { t: 0, color: '#c8d0dc', a: 1 },
  { t: 0.15, color: '#9aa6b8', a: 1 },
  { t: 0.35, color: '#707c90', a: 1 },
  { t: 1, color: '#5a667a', a: 1 },
];
/** Vertex colour is replaced by the ramps; white keeps the gradients readable. */
const W = '#ffffff';

const INTRO = 0.5;
const P = 8;
const LOOP_END = INTRO + P;
const END = LOOP_END + 1;
/** Wind (m/s, to the right) of the banks; the far veil is slower, the near drift faster. */
const WIND = 0.22;
/** Rolling swells: centres within the loop period (s) and the burst counts of one swell, rising then falling. */
const SWELLS = [1.2, 5.2];
const SWELL: [number, number][] = [[0, 5], [0.4, 10], [0.8, 14], [1.2, 11], [1.6, 6]];
const SWELL_LIFE = 4;
/** Drop to the floor, hidden. The ground test looks one step ahead and stops a particle where it stands, so a slow
 * drop lands the banks within a step (about 0.3 m) of the floor wherever they spawned in x and z. */
const DROP = -20;
/** Time (s) a bank spends hidden while it drops (the spawn volume reaches about 4.3 m up). */
const FALL = 0.25;
/** Share of a loop particle's life spent hidden while it drops. */
const HIDE = 0.03;

/** Fade in slowly after landing, hold, fade out slowly (no pop in or out). */
const fade = (color: string, a: number, hide = HIDE): Gradient => [
  { t: 0, color, a: 0 }, { t: hide, color, a: 0 }, { t: hide + 0.25, color, a }, { t: 0.7, color, a }, { t: 1, color, a: 0 },
];
/** Prewarm copies: already settled (no fade-in), hidden only for the drop (`hide` of their life), then fading out. */
const settled = (color: string, a: number, hide: number): Gradient => [
  { t: 0, color, a: 0 }, ...(hide > 0 ? [{ t: hide, color, a: 0 }] : []), { t: hide + 0.02, color, a }, { t: 0.6, color, a }, { t: 1, color, a: 0 },
];

type Layer = Emitter & { life: number; a: number; color: string };
/** Prewarm buckets: the remaining lives of a settled fog are spread evenly over [0, life]; each bucket is one burst.
 * Geometric bounds keep each bucket's hidden drop (FALL / shortest life, as a share of life) short for all its lives. */
const BUCKETS = 8;
const MIN_LIFE = 0.08;

/** A loop layer, its prewarm copies (bursts whose lifetimes cover the whole life, already faded in) and its outro copy. */
const both = (L: Layer): Emitter[] => {
  const { life, a, color, ...e } = L;
  const intro = Array.from({ length: BUCKETS }, (_, k): Emitter => {
    const lo = life * MIN_LIFE ** (1 - k / BUCKETS), hi = life * MIN_LIFE ** (1 - (k + 1) / BUCKETS);
    const hide = e.collision ? FALL / lo : 0;
    return {
      ...e, id: `${e.id}_in${k}`, phase: 'intro', rate: 0, bursts: [{ time: 0, count: Math.max(1, Math.round(e.rate * (hi - lo))) }], lifetime: [lo, hi],
      colorOverLifetime: settled(color, a, hide),
      ...(e.collision ? { sizeOverLifetime: [[0, 0], [hide, 0], [hide + 0.001, 0.95], [1, 1.15]] as [number, number][] } : {}),
    };
  });
  return [...intro, { ...e, phase: 'loop' }, { ...e, id: `${e.id}_out`, phase: 'outro', loop: false }];
};

const fog = (id: string, o: { rate: number; life: number; size: [number, number]; radius: number; color: string; a: number; v: [number, number, number]; stretch: number; collide?: boolean; rise?: number; order?: number; disc?: boolean; material?: string }): Layer => ({
  id, anchor: 'source', loop: true, maxParticles: Math.ceil(o.rate * o.life * 1.6) + 4, lifetime: [o.life * 0.85, o.life],
  speed: 0, size: o.size, rotation: [-8, 8], rate: o.rate, bursts: [], shape: { type: o.disc ? 'circle' : 'sphere', radius: o.radius } as Emitter['shape'], space: 'world',
  velocity: o.v, colorOverLifetime: fade(o.color, o.a), sizeOverLifetime: o.collide ? [[0, 0], [HIDE, 0], [HIDE + 0.001, 0.8], [0.5, 1], [1, 1.15]] : [[0, 0.8], [0.5, 1], [1, 1.15]],
  ...(o.collide ? { collision: { plane: 'ground' as const, bounce: o.rise ?? 0, dampen: 0, lifetimeLoss: 0 } } : {}),
  render: { mode: 'stretched', stretch: o.stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: o.material ?? 'fog', ...(o.order ? { order: o.order } : {}) },
  life: o.life, a: o.a, color: o.color,
});

/** A rolling swell: extra banks in a few bursts that repeat every loop period; they drop hidden, fade in, then out. */
const swell = (at: number, k: number): Emitter[] => SWELL.map(([dt, n], i): Emitter => {
  const hide = FALL / (SWELL_LIFE * 0.85);
  return {
    id: `swell_${k}_${i}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: n + 2, lifetime: [SWELL_LIFE * 0.85, SWELL_LIFE],
    speed: 0, size: [0.7, 1], rate: 0, bursts: [{ time: at + dt, count: n }], shape: { type: 'sphere', radius: 3.3 }, space: 'world',
    velocity: [WIND * 1.25, DROP, 0], collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 0 },
    colorOverLifetime: [{ t: 0, color: W, a: 0 }, { t: hide, color: W, a: 0 }, { t: hide + 0.3, color: W, a: 0.3 }, { t: 0.6, color: W, a: 0.28 }, { t: 1, color: W, a: 0 }],
    sizeOverLifetime: [[0, 0], [hide, 0], [hide + 0.001, 0.75], [0.6, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 9, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'fog' },
  };
});

const emitters: Emitter[] = [
  // Far veil: very faint long thin cloud streaks in a wall behind the action, through the whole view height (fills
  // the top of the frame); the slowest layer.
  ...both(fog('veil', { rate: 1.8, life: 11, size: [0.7, 1], radius: 4.2, color: W, a: 0.11, v: [WIND * 0.4, 0, 0], stretch: 40, order: -1, disc: true })),
  // Banks: the dense low fog on the floor, mid speed.
  ...both(fog('bank', { rate: 6, life: 10, size: [0.6, 0.85], radius: 3.3, color: W, a: 0.3, v: [WIND, DROP, 0], stretch: 10, collide: true })),
  // Rolling swells: the fog thickens and thins twice per period.
  ...SWELLS.flatMap(swell),
  // Wisps: thin pale strands that land on the banks and lift slowly off them as they drift (bounce off the floor).
  ...both(fog('wisp', { rate: 4, life: 9, size: [0.25, 0.38], radius: 3.1, color: W, a: 0.22, v: [WIND * 1.2, DROP, 0], stretch: 7, collide: true, rise: 0.002, material: 'wisp' })),
  // Near drift: a few pale strands low to the floor, moving clearly faster than the banks (parallax).
  ...both(fog('drift', { rate: 3, life: 6, size: [0.32, 0.45], radius: 3.3, color: W, a: 0.22, v: [WIND * 3, DROP, 0], stretch: 6, collide: true, material: 'wisp' })),
];

export default defineEffect({
  id: 'weather/fog',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  materials: {
    // Vapour: a soft blob warped slowly, so every bank has its own ragged edge; its coverage picks the slate ramp
    // (dark core, light rim); soft (depth fade) where it meets the floor.
    fog: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 0.8, scroll: [0.04, 0.02] },
      { node: 'ramp', input: 'alpha', gradient: FOG_RAMP },
      { node: 'soft', distance: 1 },
    ] },
    // Thin strands: no warp (it breaks small sprites into star shapes), a lighter ramp.
    wisp: { nodes: [
      { node: 'ramp', input: 'alpha', gradient: WISP_RAMP },
      { node: 'soft', distance: 0.6 },
    ] },
  },
  emitters,
});
