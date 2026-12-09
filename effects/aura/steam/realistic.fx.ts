// aura/steam, realistic (defensive, a seamless loop): a heated body venting steam. Six vents over the body (shoulders,
// upper back, hip, thigh and shin, from just above the ground to shoulder height) breathe a steady, overlapping run of
// pre-lit plume puffs (textures/procedural/smoke_plume.png, played once over each puff's life: small and dense at the
// vent, then swelling, boiling and fraying), stretched along their rise so they draw as tall, leaning wisps of widely
// varied size. The clip's brightness picks a lit steam ramp (shaded slate undersides, pale lit tops), depth-faded. The
// puffs rise fast (buoyant), grow about 6x and thin out quickly, so the column is dense at the body and wispy at the
// top; faint soft mist trails above. Once per loop each vent in turn hisses (a faster, fatter run). Element look: fire
// warms the shaded undersides, adds a dull warm under-light at the base and a few embers that ride the steam and wink
// out; water keeps it cool blue-grey. One subtle heat-haze quad shimmers over the upper body; a faint light breathes.
// Loop: steady carrier rates, hisses repeat every period, and a one-step intro drops prewarmed puffs along each column
// (each on its own clip frame, size and fade for its age), so frame 1 already shows the standing columns. Numbers are
// art, tuned by eye on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const W = '#ffffff';
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: W, a }));
const hidden: Gradient = g([0, '#000000', 0], [1, '#000000', 0]);
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;

/** Puff brightness -> the shaded steam body (mid-dark, so the steam still reads on a light background). Water keeps a
 * cool blue-grey, fire a warm grey (desaturated, so it stays steam, not soot). */
const STEAM_WATER: Gradient = g([0, '#1c2530', 1], [0.35, '#3a4755', 1], [0.7, '#62717f', 1], [1, '#9aaab8', 1]);
/** Fire: the shaded undersides pick up a warm under-light from the hot body. */
const STEAM_FIRE: Gradient = g([0, '#34201a', 1], [0.35, '#4c3c34', 1], [0.7, '#6e6660', 1], [1, '#a49c96', 1]);
/** Embers: a bright core cooling to a dark warm body, alpha blended so they read on the light sheet too. */
const EMBER: Gradient = g([0, '#ffd890', 0], [0.06, '#ffd890', 1], [0.18, '#e07a30', 1], [0.5, '#a23c14', 1], [0.85, '#5a1e0c', 1], [1, '#3a140a', 0]);

const INTRO = 0.05;
const PERIOD = 3.0;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 1.2;

type El = 'fire' | 'water';
/** Which element shows each emitter (absent = both). */
const ONLY: Record<string, El> = {};
const only = (el: El, e: Emitter): Emitter => {
  ONLY[e.id] = el;
  return e;
};

/** Hidden carrier (seed) life: it flies to a vent and fires its sub emitters there on death. */
const SEED_S = 0.05;
const seedRender = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };
const carrier = (id: string, at: Vec3, o: Partial<Emitter>, subs: string[]): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, rate: 0, bursts: [], lifetime: SEED_S, speed: 0,
  size: 0.01, shape: { type: 'point' }, space: 'world', velocity: carry(at, SEED_S), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: seedRender, ...o,
});
/** A steady carrier in three copies: intro (one step, nothing fires), loop, outro (keeps the loop rate and bursts). */
const steady = (e: Emitter): Emitter[] => [e, { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false }];

type Vent = { id: string; at: Vec3; dir: Vec3; rate: number; hiss: number; bits: number };
/** Vent points over the whole heated body (local to the anchor, which sits at the waist, 1 m up; the body spans about
 * -0.9..+0.6): shoulders, upper back, hips and a thigh, so the steam rises off the body from knee to shoulder height.
 * `hiss` = blow-off time in the period. Mostly straight up, each leaning a little its own way. */
const VENTS: Vent[] = [
  { id: 'r', at: [0.2, 0.42, 0], dir: [0.1, 0.72, -0.02], rate: 3.4, hiss: 0.35, bits: 0.8 },
  { id: 'b', at: [-0.04, 0.2, -0.22], dir: [-0.05, 0.76, -0.06], rate: 3, hiss: 1.35, bits: 0.5 },
  { id: 'l', at: [-0.2, 0.42, 0], dir: [-0.12, 0.7, -0.02], rate: 3.4, hiss: 2.3, bits: 0.9 },
  { id: 'hr', at: [0.24, -0.25, 0.05], dir: [0.06, 0.74, 0], rate: 2.6, hiss: 0.9, bits: 0 },
  { id: 'hl', at: [-0.18, -0.55, 0.04], dir: [-0.04, 0.72, 0], rate: 2.2, hiss: 1.9, bits: 0 },
  { id: 'f', at: [0.06, -0.85, 0.06], dir: [0.03, 0.7, 0], rate: 2.2, hiss: 2.7, bits: 0 },
];
/** A light breeze shears every column the same way (no mirror symmetry). */
const WIND: Vec3 = [0.1, 0, 0];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

const PUFF_LIFE: [number, number] = [1.1, 1.35];
const PUFF_SIZE: Curve = [[0, 0.35], [0.25, 0.8], [1, 2.0]];
/** Body: the shaded, darker mass of a puff (alpha). Top: a paler, smaller lit cap riding its upper half. */
const BODY_ALPHA = 0.36;
const PS: [number, number] = [0.42, 0.95];
/** Fast in, slow middle, fast fade: plumes thin out as they rise. */
const puffColor = (a: number) => white([0, 0], [0.06, a], [0.3, 0.8 * a], [0.7, 0.3 * a], [1, 0]);
const SHEET = { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 } as const;

/** Curve value at `x`, and its tail from `f` on re-timed to 0..1 and scaled to start at 1. */
const at = (c: Curve, x: number) => {
  for (let i = 1; i < c.length; i++) {
    const [t0, v0] = c[i - 1]!;
    const [t1, v1] = c[i]!;
    if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
const tail = (c: Curve, f: number): Curve => {
  const s = at(c, f);
  return [[0, 1], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v / s])];
};
/** The tail of a white alpha gradient from `f` on, re-timed to 0..1. */
const tailAlpha = (gr: Gradient, f: number): Gradient => {
  const pts = gr.map((k): [number, number] => [k.t, k.a]);
  return white([0, at(pts, f)], ...pts.filter(([t]) => t > f).map(([t, a]): [number, number] => [(t - f) / (1 - f), a]));
};

function vent(v: Vent, el: El): Emitter[] {
  const sfx = `${v.id}_${el[0]}`;
  const MIST = { fire: '#746c66', water: '#647486' };
  const vel = add(v.dir, WIND);
  const n = VENTS.indexOf(v);
  const body: Emitter = {
    id: `body_${sfx}`, sub: true, anchor: 'source', loop: false, maxParticles: 12, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: PUFF_LIFE, speed: [0, 0.08], size: PS, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: vel, gravity: -0.15,
    noise: { strength: 0.16, frequency: 0.7, scrollSpeed: 0.35, octaves: 2 },
    colorOverLifetime: puffColor(BODY_ALPHA), sizeOverLifetime: PUFF_SIZE, textureSheet: SHEET,
    // Stretched along the rise (head up, the quad trails below): tall, leaning wisps, not round stamps.
    render: { mode: 'stretched', stretch: 0.4, texture: PLUME, blend: 'alpha', intensity: 1, material: `steam_${el}` },
  };
  // The hiss: a fatter, faster run of puffs once per period.
  const hissK = { lifetime: [1.1, 1.3] as [number, number], velocity: add(vel, v.dir, 0.6) };
  const hiss: Emitter = { ...body, id: `hiss_${sfx}`, maxParticles: 4, ...hissK, size: [PS[0] * 1.15, PS[1] * 1.15] };
  // Mist: soft, faint vapour around each column that blurs its silhouette (no clip, no bumps).
  const mist: Emitter = {
    ...body, id: `mist_${sfx}`, maxParticles: 6, lifetime: [1.7, 2.0], size: [0.45, 0.55], textureSheet: undefined,
    velocity: add(vel, WIND, 0.5), noise: { strength: 0.2, frequency: 0.5, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: g([0, MIST[el], 0], [0.2, MIST[el], 0.12], [0.6, MIST[el], 0.07], [1, MIST[el], 0]),
    sizeOverLifetime: [[0, 0.6], [1, 2.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
  };
  // Prewarm: aged puffs along the column, each on the clip frame, size and fade of its age.
  const life = (PUFF_LIFE[0] + PUFF_LIFE[1]) / 2;
  const ages = [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92].map((a) => a + 0.03 * n);
  const pre = ages.flatMap((age, i): Emitter[] => {
    const f = age / life;
    const s = at(PUFF_SIZE, f);
    const aged = (src: Emitter, id: string, alpha: number, up: number): Emitter => ({
      ...src, id, maxParticles: 1, lifetime: [Math.max(0.12, life * 0.92 - age), life - age],
      size: [(src.size as [number, number])[0] * s, (src.size as [number, number])[1] * s],
      velocity: add(vel, [0, up + 0.15 * age, 0]), shape: { type: 'sphere', radius: 0.05 + 0.08 * f },
      colorOverLifetime: tailAlpha(puffColor(alpha), f), sizeOverLifetime: tail(PUFF_SIZE, f),
      textureSheet: { ...SHEET, cycles: 1 - f, startFrame: [Math.floor(64 * f), Math.floor(64 * f)] },
    });
    const id = `pre${i}_${sfx}`;
    const off = add(v.at, vel, age);
    off[1] += 0.075 * age * age; // buoyancy (gravity -0.15)
    const pb = aged(body, id, BODY_ALPHA, 0);
    const seed = carrier(`${id}_seed`, off, { phase: 'intro', loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }] }, [pb.id]);
    return [seed, pb];
  });
  const seeds = [
    carrier(`vent_${sfx}`, v.at, { rate: v.rate }, [body.id]),
    carrier(`mistseed_${sfx}`, v.at, { rate: 1.1 }, [mist.id]),
    carrier(`hissseed_${sfx}`, v.at, { bursts: [0, 0.12, 0.26].map((t) => ({ time: v.hiss + t, count: 1 })), maxParticles: 3 }, [hiss.id]),
  ].flatMap(steady);
  const out: Emitter[] = [...seeds, ...pre, mist, body, hiss];
  // Fire: a few embers ride the steam up off the shoulders and wink out.
  if (el === 'fire' && v.bits > 0) {
    const ember: Emitter = {
      id: `ember_${sfx}`, sub: true, anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: [0.9, 1.3], speed: [0.1, 0.25], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      velocity: add(v.dir, WIND, 0.3), gravity: -0.2, noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
      colorOverLifetime: EMBER,
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
    };
    out.push(...steady(carrier(`bitseed_${sfx}`, v.at, { rate: v.bits, maxParticles: 3 }, [ember.id])), ember);
  }
  return out.map((e) => only(el, e));
}

// Fire: a dull warm under-light at the base of the steam (the hot body), breathing as overlapping patches come and go.
const GLOW_AT: Vec3 = [0, -0.5, -0.05];
const glow = only('fire', {
  id: 'glow', sub: true, anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: [1.4, 1.8], speed: 0, size: [1.0, 1.3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
  colorOverLifetime: g([0, '#8a3a18', 0], [0.35, '#8a3a18', 0.12], [0.7, '#6a2a12', 0.09], [1, '#6a2a12', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
});
const glowSeeds = [
  only('fire', carrier('glowseed', GLOW_AT, { rate: 2, maxParticles: 3 }, ['glow'])),
  only('fire', carrier('glowseed_outro', GLOW_AT, { phase: 'outro', loop: false, rate: 2, maxParticles: 3 }, ['glow'])),
  only('fire', carrier('glowseed_pre', GLOW_AT, { phase: 'intro', loop: false, maxParticles: 3, bursts: [{ time: 0, count: 3 }] }, ['glow'])),
];

// Heat haze: one subtle refraction quad rising over the upper body.
const haze: Emitter = {
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 1.25, bursts: [], lifetime: 1.6, speed: 0,
  size: 1.1, shape: { type: 'point' }, space: 'world', velocity: [0, 0.45, 0],
  colorOverLifetime: white([0, 0], [0.25, 0.8], [0.7, 0.8], [1, 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 2 },
};
const hazes: Emitter[] = [
  haze,
  { ...haze, id: 'haze_outro', phase: 'outro', loop: false },
  { ...haze, id: 'haze_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 2 }], lifetime: [0.6, 1.4], velocity: [0, 0.6, 0],
    colorOverLifetime: white([0, 0.8], [0.6, 0.8], [1, 0]) },
];

// Back to front: glow, the back vent, the shoulder vents, the haze on top.
const emitters: Emitter[] = [
  ...glowSeeds,
  glow,
  ...(['fire', 'water'] as El[]).flatMap((el) => [1, 5, 4, 3, 0, 2].map((i) => VENTS[i]!).flatMap((v) => vent(v, el))),
  ...hazes,
];

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, ONLY[e.id] && ONLY[e.id] !== el ? hidden : e.colorOverLifetime]));
const ELEMENTS = { fire: gradientsFor('fire'), water: gradientsFor('water') };

const lightLoop: [number, number][] = [[0, 0.2], [0.12, 0.3], [0.3, 0.22], [0.45, 0.28], [0.75, 0.32], [0.9, 0.22], [1, 0.2]];

export default defineEffect({
  id: 'aura/steam',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 4,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { fire: { gradients: ELEMENTS.fire }, water: { gradients: ELEMENTS.water } },
  materials: {
    // The plume clip: its brightness picks a lit steam ramp (shaded undersides, pale lit tops); depth-faded.
    steam_water: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: STEAM_WATER }, { node: 'soft', distance: 0.3 }] },
    steam_fire: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: STEAM_FIRE }, { node: 'soft', distance: 0.3 }] },
    // Heat glow: warped and ragged, no erosion.
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    // Thin vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.1, scale: 0.8, scroll: [0.03, 0.08] }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water[e.id]! })),
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0.2], [1, 0.2]], range: 1.2 },
    { id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: lightLoop, range: 1.2 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.2], [1, 0.2]], range: 1.2 },
  ],
});
