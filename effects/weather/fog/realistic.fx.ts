// weather/fog, realistic (neutral; idle): low, layered ground fog drifting across the whole view in one slow wind.
// Banks lie on the floor at many depths (spawned in a wide volume, dropped to the ground in a blink while hidden, then
// drifting sideways): a darker slate underside, a mid slate body and thin pale wisps that peel off the top and rise a
// little as they drift. Above them a very faint high veil of large soft clouds reaches the top of the view, so the fog
// fills the frame and not only its middle. Every sprite is a soft circle broken by a scrolling noise and a slow warp
// (material 'fog'), stretched along the wind, so the banks read as uneven vapour, never as discs or rings.
// Colour: a cool slate ramp (neutral is never pure grey): dark #46526a underside, mid #6a788c body, near-white #e4e9f0
// wisps. Alpha stays low: the fog sets the mood and gameplay stays readable through it (idle).
// Loop: steady rates, random positions, every bank alike, so frames one period apart match. Intro: a prewarm burst of
// every layer with lifetimes spread over the whole life (so they die off as the loop takes over) and no fade-in, so the
// first frame already looks like settled fog. Outro: the fog keeps drifting at the loop rate.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const DARK = '#46526a';
const MID = '#6a788c';
const PALE = '#c8d0dc';
const CORE = '#e4e9f0';
/** High veil: a mid slate, so it lifts a dark sky and still dims a light one. */
const VEIL = '#5e6a80';

const INTRO = 0.5;
const P = 8;
const LOOP_END = INTRO + P;
const END = LOOP_END + 1;
/** Wind (m/s, to the right): slow; the near layers move a little faster (parallax comes from depth itself). */
const WIND = 0.22;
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

const fog = (id: string, o: { rate: number; life: number; size: [number, number]; radius: number; color: string; a: number; v: [number, number, number]; stretch: number; collide?: boolean; order?: number; disc?: boolean; material?: string }): Layer => ({
  id, anchor: 'source', loop: true, maxParticles: Math.ceil(o.rate * o.life * 1.6) + 4, lifetime: [o.life * 0.85, o.life],
  speed: 0, size: o.size, rotation: [-8, 8], rate: o.rate, bursts: [], shape: { type: o.disc ? 'circle' : 'sphere', radius: o.radius } as Emitter['shape'], space: 'world',
  velocity: o.v, colorOverLifetime: fade(o.color, o.a), sizeOverLifetime: o.collide ? [[0, 0], [HIDE, 0], [HIDE + 0.001, 0.8], [0.5, 1], [1, 1.15]] : [[0, 0.8], [0.5, 1], [1, 1.15]],
  ...(o.collide ? { collision: { plane: 'ground' as const, bounce: 0, dampen: 0, lifetimeLoss: 0 } } : {}),
  render: { mode: 'stretched', stretch: o.stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: o.material ?? 'fog', ...(o.order ? { order: o.order } : {}) },
  life: o.life, a: o.a, color: o.color,
});

const emitters: Emitter[] = [
  // High veil: very faint long thin cloud streaks in a wall behind the action, through the whole view height (fills
  // the top of the frame without coming near the camera).
  ...both(fog('veil', { rate: 1.6, life: 11, size: [0.7, 1], radius: 4.2, color: VEIL, a: 0.12, v: [WIND * 0.7, 0, 0], stretch: 25, order: -1, disc: true })),
  // Underside: darker slate, low and flat on the floor, the shadowed bottom of the banks.
  ...both(fog('under', { rate: 5, life: 10, size: [0.5, 0.65], radius: 3.3, color: DARK, a: 0.26, v: [WIND, DROP, 0], stretch: 9, collide: true })),
  // Body: the banks themselves, mid slate, longer and a little taller than the underside.
  ...both(fog('body', { rate: 5, life: 10, size: [0.65, 0.9], radius: 3.3, color: MID, a: 0.24, v: [WIND * 1.1, DROP, 0], stretch: 10, collide: true })),
  // Wisps: pale thin strands drawn out along the wind on top of the banks.
  ...both(fog('wisp', { rate: 4, life: 9, size: [0.3, 0.45], radius: 3.1, color: CORE, a: 0.2, v: [WIND * 1.4, DROP, 0], stretch: 4, collide: true, material: 'wisp' })),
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
    // Vapour: a soft blob warped slowly and broken by a scrolling noise, so every bank has its own ragged edge;
    // soft (depth fade) where it meets the floor.
    fog: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 0.8, scroll: [0.04, 0.02] },
      { node: 'noise', scale: 0.9, scroll: [0.05, 0.02], octaves: 3, seed: 11 },
      { node: 'soft', distance: 1 },
    ] },
    // Thin strands: noise only (a warp breaks small sprites into star shapes).
    wisp: { nodes: [
      { node: 'noise', scale: 0.6, scroll: [0.08, 0], octaves: 2, seed: 4 },
      { node: 'soft', distance: 0.4 },
    ] },
  },
  emitters,
});
