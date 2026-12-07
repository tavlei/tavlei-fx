// vortex/whirlwind, realistic: a low, wide, fast gust swirl at body height (ground to about 1.3 m, about 2.4 m
// across), not a tall funnel: a squat bowl of air (two cone meshes wrapped in code-drawn noise dust wisps,
// tools/textures/procedural/vortex_wisps.py, turning four times a second, soft-edged and depth faded; a dark shadowed
// far wall behind, lit pale wisps in front, a fixed left light baked into the sheets) round a churning core of
// tilted dust bands (dust_kick, dark on the right, lit on the left), with blade-like gusts slicing round it:
// tapered streaks on horizontal crescent meshes at three heights and off-centre radii, each lasting a few frames with
// a soft dark smear behind it. Caught in it: leaves and wood chips (wind) or embers and char (fire) whirled up, flung
// out and falling under gravity, skipping and settling; low flat bands of kicked dust (k6lite dust_kick_r6_s802,
// white, coloured by luma ramps: near-black folds, lit crests) dragged round the foot. Fire: hot blackbody gust
// blades, sooty smear, many embers and glowing licks (the wisps again, additive) whirling in the bowl. Intro: a first
// gust kicks the dust and the bowl spins up from the ground; outro: the bowl sinks and the last scraps drop. Numbers
// are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** White tint, alpha only: the dust layers take their colour from a material ramp by the atlas's brightness. */
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Dust tones, shared by both elements (materials are effect-wide; a layer set per element would double the draw calls):
 * [deep shadow, shadowed dust, lit dust, sunlit accent], warm neutral. The dust atlas's linear brightness runs about 0.55
 * to 0.9; the ramps spread that over a wide value range, so one band holds a dark underside and a lit crest. The element
 * hue rides on the wisp walls, blades, chips, flecks, fire licks and the light. Art, tuned by eye. */
const DUST_TONES = ['#100c09', '#363029', '#bcae94', '#fff8e8'] as const;
const [DEEP, DUSK, LIT, ACCENT] = DUST_TONES;
/** Shadowed dust: near black in the atlas's dark folds, the dust colour over its body, a little lighter on its edges. */
const SHADE_RAMP = g([[0, DEEP, 1], [0.58, DEEP, 1], [0.7, DUSK, 1], [1, '#5a5046', 1]]);
/** Lit dust: dust colour in the folds, lit dust over the body, the sunlit accent on the brightest crests. */
const LIT_RAMP = g([[0, DUSK, 1], [0.58, DUSK, 1], [0.7, LIT, 1], [0.84, LIT, 1], [1, ACCENT, 1]]);

const look = (el: string): Record<string, Gradient> => {
  const p = RAMPS[el]!;
  const fire = el === 'fire';
  // Value layers, dark to light: the shadowed far wall and smear, the dense dust at the foot, its lit top, and the
  // lit near wisps (pale grey-teal dust for wind, fire-lit soot for fire). The gap between them reads on both backgrounds.
  // Warm neutral dust (no green cast); the wisp sheets carry a baked left light, so `sheet` is the lit value.
  const sheet = fire ? '#a8643a' : '#e2d6be';
  const back = fire ? '#1c120e' : '#2a241e';
  const dustLit = fire ? '#9a765e' : '#b0a28a';
  const bright = fire ? p[4] : '#f6eedc';
  const wall = (c: string, a: number) => g([[0, c, a], [1, c, a]]);
  const blade = fire
    ? g([[0, p[4], 0], [0.15, p[4], 0.55], [0.45, p[3], 0.45], [0.8, p[2], 0.25], [1, p[1], 0]])
    : g([[0, bright, 0], [0.15, bright, 0.4], [0.5, dustLit, 0.28], [1, dustLit, 0]]);
  const smear = g([[0, back, 0], [0.15, back, 0.6], [0.6, back, 0.35], [1, back, 0]]);
  return {
    // Dust layers: white, alpha only; the shade/lit material ramps carry the colour.
    skirt: w([[0, 0], [0.15, 0.3], [0.6, 0.18], [1, 0]]),
    // The dense dust churning inside the bowl: the dark mass the lit wisps wrap round.
    core: w([[0, 0], [0.2, 0.75], [0.7, 0.55], [1, 0]]),
    core_lit: w([[0, 0], [0.2, 0.55], [0.7, 0.35], [1, 0]]),
    far_low: wall(back, 0.6), far_lip: wall(back, 0.45),
    near_low: wall(sheet, 0.65), near_lip: wall(sheet, 0.5),
    intro_low: g([[0, sheet, 0], [0.6, sheet, 0.6], [1, sheet, 0.7]]),
    outro_low: g([[0, sheet, 0.7], [0.6, sheet, 0.45], [1, sheet, 0]]),
    outro_far: g([[0, back, 0.6], [0.6, back, 0.4], [1, back, 0]]),
    outro_hot: fire ? g([[0, p[2], 0.45], [0.5, p[2], 0.3], [1, p[1], 0]]) : g([[0, p[3], 0], [1, p[3], 0]]),
    smear_low: smear, smear_mid: smear, smear_high: smear,
    blade_low: blade, blade_mid: blade, blade_high: blade,
    // Fire only: hot licks swirling in the bowl.
    hot_low: fire ? g([[0, p[2], 0.45], [1, p[2], 0.45]]) : g([[0, p[3], 0], [1, p[3], 0]]),
    // Leaves and wood chips (wind) or glowing char cooling to black (fire), tumbling and falling.
    chips: fire
      ? g([[0, p[3], 1], [0.3, p[2], 1], [0.55, '#3a2418', 1], [0.9, '#2a1c16', 1], [1, '#2a1c16', 0]])
      : g([[0, '#7a6440', 1], [0.5, '#6a5236', 1], [0.9, '#4e3a26', 1], [1, '#4e3a26', 0]]),
    // Embers (fire) or grit and seed fluff (wind) whipped round in the gust.
    flecks: fire
      ? g([[0, p[4], 0], [0.08, p[4], 1], [0.5, p[3], 1], [0.85, p[2], 0.8], [1, p[1], 0]])
      : g([[0, bright, 0], [0.1, bright, 1], [0.8, dustLit, 0.85], [1, dustLit, 0]]),
    kick: w([[0, 0], [0.15, 0.6], [0.6, 0.35], [1, 0]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.keys(RAMPS).map((k) => [k, look(k)]));

const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const WISPS = (down: boolean) => ({ file: `textures/procedural/vortex_whirlwind_wisps_${down ? 'down' : 'up'}.png` });
const DUST = { file: 'textures/flipbooks/k6lite/dust_kick_r6_s802.png' } as const;
/** The kicked-dust clip (one-shot) played once over each particle's life, from its first frame. */
const BANDS = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

const INTRO = 0.4;
const PERIOD = 1;
const LOOP_END = INTRO + 3 * PERIOD;
const END = LOOP_END + 0.6;

/** The anchor is 1 m above the ground. The bowl: a flipped cone from the anchor down to the ground (wide at the top,
 * narrow at the foot) and a short lip flaring above it. */
const RIM = 0.95;
const low = { procedural: 'cone' as const, radiusBottom: RIM, radiusTop: 0.3, height: 1.0, segments: 48 };
const lip = { procedural: 'cone' as const, radiusBottom: RIM, radiusTop: 1.12, height: 0.28, segments: 48 };
/** Wisp sheets: one row of 64 cells, 63 frames per turn (the last cell repeats the first, so a fractional frame never
 * samples off the atlas); a whole number of turns per period keeps the loop seamless. */
const turn = (turns: number) => ({ cols: 64, rows: 1, frames: 63, mode: 'fps' as const, fps: (63 * turns) / PERIOD, startFrame: 0 });
const tilt = (x: number, z: number) => [[x, x], [0, 0], [z, z]] as [[number, number], [number, number], [number, number]];
const cycle = {
  anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true, rate: 1 / PERIOD,
  bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.03, size: 1,
  sizeOverLifetime: [[0, 1], [1, 1]] as [number, number][],
};
/** One bowl layer: `down` is the low cone (flipped), else the lip. Slightly tilted so it is not a perfect turntable. */
const bowl = (id: string, down: boolean, side: 'near' | 'far', scale: number, turns: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, phase: 'loop', ...cycle, size: scale, textureSheet: turn(turns),
  rotation3d: down ? tilt(180 + 5, 4) : tilt(5, 4),
  render: {
    mode: 'mesh', mesh: down ? low : lip, texture: WISPS(down), blend: 'alpha', intensity: 1,
    cull: side === 'far' ? 'front' : 'back', material: 'shred',
  },
});

/** A gust blade: a tapered streak on a horizontal crescent round the axis, off-centre and at a height set by its
 * vertical drift, lasting a few frames; a wider soft dark smear trails it. */
const crescent = (radius: number, width: number, arc: number) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 40 });
const gust = (k: string, radius: number, vy: number, rate: number): Omit<Emitter, 'colorOverLifetime'>[] => {
  const base = {
    phase: 'loop' as const, anchor: 'source' as const, space: 'local' as const, loop: true, rate, bursts: [{ time: 0, count: 1 }],
    maxParticles: 6, speed: 0, size: [0.9, 1.12] as [number, number], shape: { type: 'circle' as const, radius: 0.18 },
    velocity: [0, vy, 0] as [number, number, number], rotation3d: [[-6, 6], [0, 360], [-6, 6]] as [[number, number], [number, number], [number, number]],
  };
  return [
    { ...base, id: `smear_${k}`, lifetime: [0.22, 0.3], sizeOverLifetime: [[0, 0.95], [1, 1.08]],
      render: { mode: 'mesh', mesh: crescent(radius + 0.04, 0.3, 150), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear', cull: 'none' } },
    { ...base, id: `blade_${k}`, lifetime: [0.18, 0.26], sizeOverLifetime: [[0, 0.96], [1, 1.06]],
      render: { mode: 'mesh', mesh: crescent(radius, 0.22, 110), texture: 'streak', blend: 'alpha', intensity: 1, material: 'blade', cull: 'none', order: 1 } },
  ];
};

// Draw order: dust skirt (-1), far wall, smears, near wall, then blades, fire licks, chips and flecks on top (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dust dragged round the foot: low flat bands of kicked dust (k6lite dust_kick) rolling out and slowing, dark in
    // the folds and lighter on the crests (the shade ramp); never a pile of round puffs.
    id: 'skirt', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 8, bursts: [{ time: 0, count: 4 }],
    maxParticles: 18, lifetime: [1.5, 2.0], speed: [0.3, 0.7], size: [1.2, 1.6], rotation: [-8, 8],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0.15, -3.6, -0.1],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.5, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    textureSheet: BANDS,
    // Same material and order as the core, so both draw in one batch.
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'shade' },
  },
  bowl('far_low', true, 'far', 0.97, 4),
  bowl('far_lip', false, 'far', 0.97, 4),
  {
    // Dust churning in the bowl, dragged round in noise, sinking towards the narrow foot.
    id: 'core', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 16, bursts: [{ time: 0, count: 8 }],
    maxParticles: 24, lifetime: [1.0, 1.4], speed: [0.1, 0.3], size: [0.8, 1.05], rotation: [-16, 8],
    shape: { type: 'circle', radius: 0.35 }, velocity: [0.25, -0.45, -0.1],
    noise: { strength: 0.3, frequency: 0.9, scrollSpeed: 1, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.5, 1], [1, 1.2]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'shade' },
  },
  {
    // The lit flank of the churning dust: paler bands on the left, over the dark core.
    id: 'core_lit', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 12, bursts: [{ time: 0, count: 5 }],
    maxParticles: 18, lifetime: [0.9, 1.3], speed: [0.1, 0.3], size: [0.6, 0.85], rotation: [-22, 4],
    shape: { type: 'circle', radius: 0.3 }, velocity: [-0.2, -0.3, 0.2],
    noise: { strength: 0.3, frequency: 0.9, scrollSpeed: 1, octaves: 2 },
    sizeOverLifetime: [[0, 0.7], [0.5, 1], [1, 1.2]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'lit' },
  },
  ...gust('low', 0.62, -3.4, 5).slice(0, 1),
  ...gust('mid', 0.86, -1.4, 6).slice(0, 1),
  ...gust('high', 1.04, 0.5, 5).slice(0, 1),
  bowl('near_low', true, 'near', 1, 4),
  bowl('near_lip', false, 'near', 1, 4),
  ...gust('low', 0.62, -3.4, 5).slice(1),
  ...gust('mid', 0.86, -1.4, 6).slice(1),
  ...gust('high', 1.04, 0.5, 5).slice(1),
  // Fire only: hot licks, the wisps again (additive), glowing inside the bowl.
  { ...bowl('hot_low', true, 'near', 0.99, 5), render: { ...bowl('hot_low', true, 'near', 0.99, 5).render, blend: 'additive', intensity: 1.5, material: 'licks', order: 1 } },
  {
    // Leaves and chips (char for fire) whirled up, flung out of the bowl, falling, skipping and settling.
    id: 'chips', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 16, bursts: [{ time: 0, count: 6 }],
    maxParticles: 34, lifetime: [1.2, 1.7], speed: [0.5, 1.0], size: [0.05, 0.1], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'circle', radius: 0.6 }, velocity: [0.3, 2.4, 0.2], gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    noise: { strength: 0.35, frequency: 1.8, scrollSpeed: 1, octaves: 1 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Embers (fire) or grit and fluff (wind) whipped round, streaking along their flight.
    id: 'flecks', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 48, bursts: [{ time: 0, count: 14 }],
    maxParticles: 60, lifetime: [0.5, 0.8], speed: [0.4, 1.0], size: [0.025, 0.045],
    shape: { type: 'circle', radius: 0.8 }, velocity: [-0.6, 0.9, 0.3], gravity: 1.5,
    noise: { strength: 0.3, frequency: 2, scrollSpeed: 1.2, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  // Intro: the first gust kicks up dust and the bowl spins up out of the ground.
  {
    id: 'kick', phase: 'intro', anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }],
    maxParticles: 8, lifetime: [0.9, 1.2], speed: [0.5, 1.0], size: [0.6, 0.9], rotation: [-10, 10],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0.2, -7, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.35, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.1], [0.15, 0.6], [1, 1.6]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'shade', order: -1 },
  },
  {
    ...bowl('intro_low', true, 'near', 1, 4), phase: 'intro', loop: false, rate: 0, maxParticles: 1, lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.15], [0.7, 0.92], [1, 1]],
  },
  // Outro: the bowl (far wall, near wall, fire licks) sinks into the ground and lets go.
  ...([['outro_far', 'far', 0.97, undefined], ['outro_low', 'near', 1, undefined], ['outro_hot', 'near', 0.99, 'licks']] as const).map(([id, side, scale, mat]) => {
    const b = bowl(id, true, side, scale, 4);
    return {
      ...b, phase: 'outro' as const, loop: false, rate: 0, maxParticles: 1, lifetime: END - LOOP_END,
      sizeOverLifetime: [[0, 1], [0.6, 0.6], [1, 0.15]] as [number, number][],
      render: mat ? { ...b.render, blend: 'additive' as const, intensity: 1.5, material: mat, order: 1 } : b.render,
    };
  }),
];

const BASE = ELEMENTS.wind!;

export default defineEffect({
  id: 'vortex/whirlwind',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Air scraps: the stripes warped and cut into ragged pieces by noise, soft against the ground.
    shred: { nodes: [
      { node: 'distortion', strength: 0.0005, scale: 2, scroll: [0.3, 0.2] },
      { node: 'soft', distance: 0.3 },
    ] },
    // Gust blade: the streak ragged along its length and eaten away as it fades.
    blade: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 3, scroll: [0, 0] },
      { node: 'noise', scale: 3, scroll: [0, 0], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.45, edge: 0.001, edgeColor: '#808080' },
    ] },
    smear: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 2.5, scroll: [0, 0] },
      { node: 'soft', distance: 0.3 },
    ] },
    // Dust atlas: its brightness picks the element's dust tones (shadowed body or lit flank).
    shade: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SHADE_RAMP }, { node: 'soft', distance: 0.4 }] },
    lit: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: LIT_RAMP }, { node: 'soft', distance: 0.4 }] },
    // Hot licks: the wisps themselves glowing (the atlas is one long row of cells, so uv noise would only cut bands).
    licks: { nodes: [{ node: 'distortion', strength: 0.0008, scale: 3, scroll: [0.5, 0.6] }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  lights: [{ id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1], [0.5, 1.3], [1, 1]], range: 3 }],
});
