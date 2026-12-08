// aura/steam, realistic (defensive, a seamless loop): a heated body venting thin steam from both shoulders and high on
// the back. Each vent breathes a soft, denser breath of vapour at the mouth that feeds a loose column of pre-lit plume puffs
// (textures/procedural/smoke_plume.png, played once over each puff's life, so every puff grows, boils and frays) that
// rises, leans outward, shears downwind and thins away, wrapped in faint soft mist that blurs the silhouette. The clip's
// brightness picks a lit steam ramp (shaded slate undersides, pale lit tops; never flat white), depth-faded. Once per loop each vent in turn hisses (a fatter run of
// faster puffs). Element look: fire tints the steam warm grey, adds a dull heat glow on the shoulders and a few embers
// that ride the steam and wink out; water keeps it cool blue-grey and spits condensation droplets that arc down under
// gravity and settle on the ground. One subtle heat-haze quad shimmers over the upper body; a faint light breathes.
// Loop: steady carrier rates, hisses repeat every period, and a one-step intro drops prewarmed puffs along each column
// (each on its own clip frame and size for its age), so frame 1 already shows the standing columns. Numbers are art,
// tuned by eye on the renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const W = '#ffffff';
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: W, a }));
const hidden: Gradient = g([0, '#000000', 0], [1, '#000000', 0]);
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;

/** Plume brightness -> steam: shaded undersides mid-dark, lit tops pale but not white (steam is the one light smoke,
 * still lit). Water keeps a cool blue-grey, fire a warm grey (desaturated, so it stays steam, not soot). */
const STEAM_WATER: Gradient = g([0, '#1c2530', 1], [0.35, '#33404c', 1], [0.7, '#4e5c6c', 1], [1, '#6c7c8e', 1]);
const STEAM_FIRE: Gradient = g([0, '#221f1d', 1], [0.35, '#3c3733', 1], [0.7, '#58514c', 1], [1, '#78706a', 1]);
/** Embers: a bright core cooling to a dark warm body, alpha blended so they read on the light sheet too. */
const EMBER: Gradient = g([0, '#ffd890', 0], [0.06, '#ffd890', 1], [0.18, '#e07a30', 1], [0.5, '#a23c14', 1], [0.85, '#5a1e0c', 1], [1, '#3a140a', 0]);
/** Droplets: a pale glint at the vent, then a darker blue body (reads on light), fading as they settle. */
const DROP: Gradient = g([0, '#d4ecfa', 0], [0.05, '#d4ecfa', 0.9], [0.2, '#5c94c4', 0.9], [0.8, '#2a5a8a', 0.8], [1, '#2a5a8a', 0]);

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

type Vent = { id: string; at: Vec3; dir: Vec3; rate: number; hiss: number; rot: number; bits: number };
/** Vent mouths (local to the waist anchor) and the way their steam leaves; `hiss` = blow-off time in the period. */
const VENTS: Vent[] = [
  { id: 'r', at: [0.19, 0.44, -0.02], dir: [0.24, 0.44, -0.04], rate: 1.4, hiss: 0.35, rot: 10, bits: 1.1 },
  { id: 'b', at: [-0.04, 0.3, -0.24], dir: [-0.06, 0.5, -0.14], rate: 1.1, hiss: 1.35, rot: -20, bits: 0.7 },
  { id: 'l', at: [-0.19, 0.44, -0.02], dir: [-0.24, 0.42, -0.04], rate: 1.4, hiss: 2.3, rot: 35, bits: 1.35 },
];
/** A light breeze shears every column the same way (no mirror symmetry). */
const WIND: Vec3 = [0.1, 0.02, 0];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

const PUFF_LIFE: [number, number] = [1.8, 2.2];
const PUFF_SIZE: Curve = [[0, 0.25], [0.3, 0.7], [1, 1.6]];
const PUFF_ALPHA = 0.36;
const PS: [number, number] = [0.85, 1.05];
const puffColor = (a: number) => white([0, 0], [0.08, a], [0.5, 0.8 * a], [1, 0]);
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

const alphaAt = (gr: Gradient, x: number) => at(gr.map((k): [number, number] => [k.t, k.a]), x);

function vent(v: Vent, el: El): Emitter[] {
  const sfx = `${v.id}_${el[0]}`;
  const MIST = { fire: '#6a625c', water: '#5e6e80' };
  const material = el === 'fire' ? 'steam_fire' : 'steam_water';
  const vel = add(v.dir, WIND);
  const puff: Emitter = {
    id: `puff_${sfx}`, sub: true, anchor: 'source', loop: false, maxParticles: 12, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: PUFF_LIFE, speed: [0, 0.08], size: PS, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: vel, gravity: -0.06,
    noise: { strength: 0.14, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: puffColor(PUFF_ALPHA), sizeOverLifetime: PUFF_SIZE, textureSheet: SHEET,
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material },
  };
  // The jet: a soft, denser breath of vapour at the mouth (no clip, so no beads), swallowed by the column.
  const JET = { fire: '#8a827c', water: '#7c8c9c' }[el];
  const jet: Emitter = {
    ...puff, id: `jet_${sfx}`, maxParticles: 10, lifetime: [0.5, 0.65], size: [0.26, 0.32], speed: [0, 0.05], rotation: [0, 360],
    velocity: add(v.dir, v.dir, 0.8), gravity: 0, noise: undefined, textureSheet: undefined,
    colorOverLifetime: g([0, JET, 0], [0.15, JET, 0.16], [0.6, JET, 0.1], [1, JET, 0]), sizeOverLifetime: [[0, 0.5], [1, 1.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
  };
  // The hiss: a fatter run of faster puffs once per period.
  const hiss: Emitter = {
    ...puff, id: `hiss_${sfx}`, maxParticles: 6, lifetime: [1.5, 1.8], size: [0.95, 1.1],
    velocity: add(v.dir, add(v.dir, WIND), 0.7), colorOverLifetime: puffColor(0.24), sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.8]],
  };
  // Mist: soft, faint vapour around each column that blurs its silhouette (no clip, no bumps).
  const mist: Emitter = {
    ...puff, id: `mist_${sfx}`, maxParticles: 8, lifetime: [2.2, 2.6], size: [0.6, 0.75], textureSheet: undefined,
    velocity: add(vel, WIND, 0.5), noise: { strength: 0.2, frequency: 0.5, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: g([0, MIST[el], 0], [0.2, MIST[el], 0.06], [0.6, MIST[el], 0.04], [1, MIST[el], 0]),
    sizeOverLifetime: [[0, 0.6], [1, 2.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
  };
  // Prewarm: aged puffs along the column, each on the clip frame and size of its age.
  const life = (PUFF_LIFE[0] + PUFF_LIFE[1]) / 2;
  const ages = [0.25, 0.6, 0.95, 1.3, 1.6].map((a) => a + 0.06 * VENTS.indexOf(v));
  const pre = ages.flatMap((age, i): Emitter[] => {
    const f = age / life;
    const id = `pre${i}_${sfx}`;
    const s = at(PUFF_SIZE, f);
    const p: Emitter = {
      ...puff, id, maxParticles: 1, lifetime: [Math.max(0.12, life * 0.9 - age), life - age],
      size: [PS[0] * s, PS[1] * s], velocity: add(vel, [0, 0.06 * age, 0]), shape: { type: 'sphere', radius: 0.04 + 0.08 * f },
      colorOverLifetime: white([0, alphaAt(puffColor(PUFF_ALPHA), f)], ...(f < 0.5 ? [[(0.5 - f) / (1 - f), 0.8 * PUFF_ALPHA] as [number, number]] : []), [1, 0]),
      sizeOverLifetime: tail(PUFF_SIZE, f),
      textureSheet: { ...SHEET, cycles: 1 - f, startFrame: [Math.floor(64 * f), Math.floor(64 * f)] },
    };
    const off = add(v.at, vel, age);
    off[1] += 0.03 * age * age; // buoyancy (gravity -0.06)
    const m: Emitter = {
      ...mist, id: `${id}_mist`, maxParticles: 1, lifetime: [Math.max(0.12, 2.2 - age), 2.4 - age], size: [0.6 * (0.6 + 1.6 * f), 0.75 * (0.6 + 1.6 * f)],
      colorOverLifetime: g([0, MIST[el], 0.06], [1, MIST[el], 0]), sizeOverLifetime: [[0, 1], [1, 2.2 / (0.6 + 1.6 * f)]],
    };
    const seed = carrier(`${id}_seed`, off, { phase: 'intro', loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }] }, [id, m.id]);
    return [seed, p, m];
  });
  const seeds = [
    carrier(`vent_${sfx}`, v.at, { rate: v.rate }, [puff.id]),
    carrier(`mistseed_${sfx}`, v.at, { rate: 1.3 }, [mist.id]),
    carrier(`jetseed_${sfx}`, v.at, { rate: 3 }, [jet.id]),
    carrier(`hissseed_${sfx}`, v.at, { bursts: [0, 0.12, 0.26].map((t) => ({ time: v.hiss + t, count: 1 })), maxParticles: 3 }, [hiss.id]),
  ].flatMap(steady);
  // Fire: embers ride the steam and wink out. Water: condensation droplets spit out, arc down and settle.
  const bits: Emitter =
    el === 'fire'
      ? {
          id: `ember_${sfx}`, sub: true, anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 1 }],
          lifetime: [0.9, 1.4], speed: [0.1, 0.25], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
          velocity: add(v.dir, WIND, 1.2), gravity: -0.15, noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
          colorOverLifetime: EMBER,
          render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
        }
      : {
          id: `drop_${sfx}`, sub: true, anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 1 }],
          lifetime: [0.9, 1.1], speed: [0.15, 0.35], size: [0.03, 0.042], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
          velocity: [v.dir[0] * 1.6, 0.9, v.dir[2] * 2], gravity: 5,
          collision: { plane: 'ground', bounce: 0.05, dampen: 0.9, lifetimeLoss: 0 },
          colorOverLifetime: DROP, sizeOverLifetime: [[0, 0.5], [0.1, 1], [0.8, 1], [1, 0.6]],
          render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
        };
  const bitSeed = steady(carrier(`bitseed_${sfx}`, v.at, { rate: v.bits * (el === 'fire' ? 1.3 : 1), maxParticles: 3 }, [bits.id]));
  return [...seeds, ...bitSeed, ...pre, mist, puff, jet, hiss, bits].map((e) => only(el, e));
}

// Fire: a dull heat glow over the shoulders and upper back, breathing as overlapping patches come and go.
const GLOW_AT: Vec3 = [0, 0.44, -0.08];
const glow = only('fire', {
  id: 'glow', sub: true, anchor: 'source', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: [1.4, 1.8], speed: 0, size: [0.8, 1.0], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
  colorOverLifetime: g([0, '#8a3a18', 0], [0.35, '#8a3a18', 0.08], [0.7, '#6a2a12', 0.06], [1, '#6a2a12', 0]),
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
  ...(['fire', 'water'] as El[]).flatMap((el) => [VENTS[1]!, VENTS[0]!, VENTS[2]!].flatMap((v) => vent(v, el))),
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
    // The plume clip: its brightness picks a lit steam ramp (shaded undersides, pale tops); depth-faded.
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
