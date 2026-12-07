// vortex/tornado, realistic: a tall standing tornado, ground to about 2.4 m. The funnel is two cone meshes meeting at
// the anchor (a narrow rope at the ground, flaring to a wider top), leaning and bent (never a turntable), wrapped in
// code-drawn noise dust wisps (tools/textures/procedural/vortex_wisps.py, soft, fading out at the rim) warped by noise,
// depth faded, with a faint dusty haze and a fixed left light baked into the sheet (lit flank, shadow flank), the far
// wall darker than the near one and turning slower. The body: long bands of kicked dust (k6lite dust_kick_r6_s802,
// white, coloured by a luma ramp shared by all elements) tilted along the helix, dark on the shadowed right, lit on the left; real smoke
// (smoke_puff_r6_s802) pulled down the rope; and a debris skirt rolling out along the ground. Chips are flung
// out of the funnel, fall under gravity, skip and settle; flecks are drawn up it in noise. Elements: wind (grey-teal
// dust, tan grit), fire (soot funnel lit warm by its fire, flame streaks wrapping the helix (the wisps, additive), a few flame tongues
// from the k6lite fire_torch_a_s702 loop in its own colour, embers),
// ice (blue-grey frost mist, pale chips, snow), lightning (storm-grey funnel, jagged arcs: fast particles shaken by
// fine noise, their trails the bolts). Intro: the funnel spins up from its waist; outro: it narrows to its axis and
// lets the dust go. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
/** Body colours per element, dark to light: [far wall (shadow), near wisps (motion streaks), shadow-side smoke (dense,
 * dark brown/slate), lit-side smoke (warm or cool rim), debris, core accent (the brightest thing in the column)].
 * Desaturated; the element is a tint. The value range runs from the shadowed side of the body to the lit core, so the
 * column reads as a lit volume on both backgrounds: dark mass on light, lit rim and core on dark. */
const BODY: Record<string, [string, string, string, string, string, string]> = {
  wind: ['#2c251e', '#e6d6b6', '#3a322a', '#b9a888', '#2e241a', '#fff4dc'],
  fire: ['#160e0a', '#e0904c', '#22160f', '#b8622e', '#1c1410', '#ffd890'],
  ice: ['#16283c', '#dcf0fa', '#22405a', '#b4d8ea', '#3c7ea6', '#f6feff'],
  lightning: ['#121322', '#b0b8e4', '#1a1c30', '#7a80aa', '#1c1c24', '#eef2ff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = (c: string): Gradient => g([[0, c, 0], [1, c, 0]]);
/** White tint, alpha only: the flipbook layers take their colour from a material ramp by the atlas's brightness. */
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
/** `c` scaled by `k` in linear light, as hex. */
const dim = (c: string, k: number) =>
  `#${[1, 3, 5].map((i) => Math.round(srgb(Math.min(1, lin(parseInt(c.slice(i, i + 2), 16) / 255) * k)) * 255).toString(16).padStart(2, '0')).join('')}`;
/** A ramp by luma that gives colour × atlas brightness: the old tinted look of a white atlas, kept exactly. */
const times = (c: string): Gradient => [0, 0.3, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((t) => ({ t, color: dim(c, t), a: 1 }));

const look = (el: string): Record<string, Gradient> => {
  const p = RAMPS[el]!;
  const [far, near, smoke, lit, chip, core] = BODY[el]!;
  const fire = el === 'fire';
  const wall = (c: string, a: number) => g([[0, c, a], [1, c, a]]);
  const grow = (c: string, a: number) => g([[0, c, 0], [0.5, c, a * 0.8], [1, c, a]]);
  const shrink = (c: string, a: number) => g([[0, c, a], [0.6, c, a * 0.6], [1, c, 0]]);
  // The wisp sheets are only faint motion streaks over the particle body.
  const FA = 0.7, NU = 0.7, ND = 0.55;
  return {
    far_up: wall(far, FA), far_down: wall(far, FA),
    near_up: wall(near, NU), near_down: wall(near, ND),
    flames: fire ? w([[0, 0], [0.15, 0.9], [0.6, 0.75], [1, 0]]) : off('#ffffff'),
    // Fire: the flames light the dust round them, a warm glow riding the column.
    // Fire: flame streaks wrapping the funnel along its helix (the wisps again, additive, blackbody).
    hot_up: fire ? g([[0, p[2], 0.55], [1, p[2], 0.55]]) : off(p[2]),
    hot_down: fire ? g([[0, p[2], 0.6], [1, p[2], 0.6]]) : off(p[2]),
    // Additive, so its ramp is the fire glow colour; the late fade to a deeper red is now in the alpha.
    glow: fire ? w([[0, 0], [0.2, 0.45], [0.6, 0.22], [1, 0]]) : off('#ffffff'),
    intro_far: grow(far, FA), intro_up: grow(near, NU), intro_down: grow(near, ND),
    outro_far: shrink(far, FA), outro_up: shrink(near, NU), outro_down: shrink(near, ND),
    // The skirt stays darker and flatter than the column: shadowed dust hugging the ground.
    // Flipbook layers: white, alpha only; the shade/lit material ramps carry the colour.
    skirt: w([[0, 0], [0.15, 0.22], [0.6, 0.12], [1, 0]]),
    rope: w([[0, 0], [0.15, 0.85], [0.8, 0.7], [1, 0]]),
    column: w([[0, 0], [0.15, 0.7], [0.6, 0.5], [1, 0]]),
    lit: w([[0, 0], [0.2, 0.45], [0.6, 0.3], [1, 0]]),
    release: w([[0, 0], [0.1, 0.55], [0.6, 0.3], [1, 0]]),
    chips: fire
      ? g([[0, p[3], 1], [0.25, '#4a2a1c', 1], [0.5, chip, 1], [0.9, chip, 1], [1, chip, 0]])
      : g([[0, chip, 1], [0.9, chip, 1], [1, chip, 0]]),
    // Small stuff caught in the spin: embers (fire), snow (ice), dust grit (wind), sparks (lightning).
    flecks: fire
      ? g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : el === 'ice'
        ? g([[0, p[4], 0], [0.15, p[4], 0.95], [0.8, p[3], 0.8], [1, p[3], 0]])
        : el === 'lightning'
          ? g([[0, p[4], 0], [0.1, p[4], 1], [0.5, p[3], 0.9], [1, p[2], 0]])
          : g([[0, core, 0], [0.1, core, 1], [0.7, lit, 0.9], [1, lit, 0]]),
    arcs: el === 'lightning' ? g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]]) : off(p[3]),
  };
};
const ELEMENTS = Object.fromEntries(Object.keys(RAMPS).map((k) => [k, look(k)]));
/** Dust and smoke atlas colours, shared by all elements (materials are effect-wide; one layer set per element would
 * double the draw calls): warm-neutral shadowed dust and its lit flank, between the elements' body colours. The element
 * hue rides on the wisp walls, flames, chips, flecks and the light. */
const DUST_SHADE = '#322c27';
const DUST_LIT = '#b4ada0';

const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** The smoke clip played once over each particle's life (a one-shot clip: whole atlas, from its first frame). */
const MIDLIFE = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
/** The flame atlas: 64 frames at 28.981 fps (its provenance). */
const FLAME_FPS = 28.981;
/** Code-drawn noise dust wisps wrapped round the cones (tools/textures/procedural/vortex_wisps.py), white. */
const WISPS = (down: boolean) => ({ file: `textures/procedural/vortex_tornado_wisps_${down ? 'down' : 'up'}.png` });
const DUST = { file: 'textures/flipbooks/k6lite/dust_kick_r6_s802.png' } as const;
/** Kicked-dust bands tilted along the helix (the clip once per life): the body reads as dust wrapped round the funnel. */
const BANDS = { cols: 8, rows: 8, mode: 'lifetime' as const, cycles: 1 };

const INTRO = 0.6;
const PERIOD = 2;
const LOOP_END = INTRO + 2 * PERIOD;
const END = LOOP_END + 0.7;

/** The anchor sits 1 m above the ground: the lower cone (flipped) is the rope to the ground, the upper the flaring
 * funnel. Radii in metres at the waist, the foot and the top. */
const WAIST = 0.24;
const upper = { procedural: 'cone' as const, radiusBottom: WAIST, radiusTop: 0.72, height: 1.4, segments: 48 };
const lower = { procedural: 'cone' as const, radiusBottom: WAIST, radiusTop: 0.07, height: 1.02, segments: 48 };
/** The funnel bends: the top leans one way, the rope trails the other way at the foot. */
const LEAN_UP: [number, number, number] = [4, 0, -9];
const LEAN_DOWN: [number, number, number] = [180 - 3, 0, -6];
/** Wisp sheets: one row of 64 cells, 63 frames per turn (the last cell repeats the first, so a fractional frame never
 * samples off the atlas); a whole number of turns per period keeps the loop seamless. */
const turn = (turnsPerPeriod: number) => ({ cols: 64, rows: 1, frames: 63, mode: 'fps' as const, fps: (63 * turnsPerPeriod) / PERIOD, startFrame: 0 });
const cycle = {
  anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true, rate: 1 / PERIOD,
  bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05, size: 1,
  sizeOverLifetime: [[0, 1], [1, 1]] as [number, number][],
};
type Wall = { scale: number; turns: number; side: 'near' | 'far' };
const funnel = (id: string, down: boolean, w: Wall): Omit<Emitter, 'colorOverLifetime'> => ({
  id, phase: 'loop', ...cycle, size: w.scale, textureSheet: turn(w.turns),
  rotation3d: (down ? LEAN_DOWN : LEAN_UP).map((a) => [a, a]) as [[number, number], [number, number], [number, number]],
  render: {
    mode: 'mesh', mesh: down ? lower : upper, texture: WISPS(down), blend: 'alpha',
    intensity: 1, cull: w.side === 'far' ? 'front' : 'back', material: 'dust',
  },
});
const pair = (id: string, w: Wall) => [funnel(`${id}_up`, false, w), funnel(`${id}_down`, true, w)];

const FAR: Wall = { scale: 0.97, turns: 3, side: 'far' };
const NEAR: Wall = { scale: 1, turns: 4, side: 'near' };

// Draw order: skirt (-1), the far wall, the near wall, the rope and column smoke, then debris, flecks,
// flames and arcs over the funnel (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Debris skirt: low flat bands of shadowed kicked dust (k6lite dust_kick) rolling out along the ground at the
    // foot. Wide and flat, never a stack of round puffs.
    id: 'skirt', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 9, bursts: [{ time: 0, count: 5 }],
    maxParticles: 24, lifetime: [1.8, 2.4], speed: [0.2, 0.6], size: [0.8, 1.1], rotation: [-8, 8],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0.2, -2.6, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    noise: { strength: 0.25, frequency: 0.7, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'shade', order: -1 },
  },
  ...pair('far', FAR),
  {
    // The rope: dust pulled down the narrow lower funnel to the ground.
    id: 'rope', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 22, bursts: [{ time: 0, count: 8 }],
    maxParticles: 24, lifetime: [0.7, 0.85], speed: [0.05, 0.15], size: [0.26, 0.34],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [-0.12, -1.35, 0],
    noise: { strength: 0.15, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 },
    sizeOverLifetime: [[0, 0.9], [0.5, 1], [1, 0.75]],
    textureSheet: MIDLIFE,
    // Stretched along the downdraft: the rope reads as streaming dust, not a stack of balls.
    render: { mode: 'stretched', stretch: 0.5, texture: SMOKE, blend: 'alpha', intensity: 1, material: 'shade' },
  },
  {
    // Shadowed dust inside the funnel and spilling out of its top: a few large soft puffs behind the near wall that
    // give the shell depth, drifting to the shadowed right.
    id: 'column', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 28, bursts: [{ time: 0, count: 10 }],
    maxParticles: 36, lifetime: [1.3, 1.6], speed: [0.15, 0.3], size: [0.5, 0.68], rotation: [-20, -6],
    shape: { type: 'cone', angle: 16, radius: 0.1 }, velocity: [0.3, 1.0, -0.1],
    noise: { strength: 0.35, frequency: 0.7, scrollSpeed: 0.8, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.5, 1.2], [1, 1.7]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'shade' },
  },
  {
    // Lit dust on the sunward (left) flank, in front of the shadowed puffs, so the body has a lit rim.
    id: 'lit', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 22, bursts: [{ time: 0, count: 6 }],
    maxParticles: 28, lifetime: [1.1, 1.4], speed: [0.15, 0.3], size: [0.3, 0.6], rotation: [-30, 4],
    shape: { type: 'cone', angle: 14, radius: 0.1 }, velocity: [-0.06, 1.05, 0.25],
    noise: { strength: 0.35, frequency: 0.7, scrollSpeed: 0.8, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.5, 1.2], [1, 1.6]],
    textureSheet: BANDS,
    render: { mode: 'billboard', texture: DUST, blend: 'alpha', intensity: 1, material: 'lit' },
  },
  ...pair('near', NEAR),
  ...pair('hot', { scale: 0.99, turns: 5, side: 'near' }).map((e) => ({ ...e, render: { ...e.render, blend: 'additive' as const, intensity: 1.1, order: 1 } })),
  {
    // Fire: the flames' light on the dust round them, a dim warm glow riding the column (additive, soft).
    id: 'glow', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 22, bursts: [{ time: 0, count: 8 }],
    maxParticles: 28, lifetime: [0.8, 1.1], speed: [0.2, 0.4], size: [0.45, 0.6], rotation: [0, 360],
    shape: { type: 'cone', angle: 22, radius: 0.12 }, velocity: [0.15, 1.2, 0.1],
    noise: { strength: 0.45, frequency: 0.8, scrollSpeed: 0.9, octaves: 2 },
    sizeOverLifetime: [[0, 0.6], [0.5, 1.2], [1, 1.5]],
    textureSheet: MIDLIFE,
    render: { mode: 'billboard', texture: SMOKE, blend: 'additive', intensity: 1, material: 'glow' },
  },
  {
    // Chips and grit (leaves, char, ice) flung out of the funnel, falling, skipping once and settling.
    id: 'chips', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 14, bursts: [{ time: 0, count: 6 }],
    maxParticles: 40, lifetime: [1.4, 2.0], speed: [1.2, 2.4], size: [0.04, 0.09], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'cone', angle: 70, radius: 0.4 }, velocity: [-0.3, 1.7, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0.05 },
    noise: { strength: 0.8, frequency: 1.4, scrollSpeed: 1, octaves: 1 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks caught in the spin: short streaks drawn up the funnel in noise.
    id: 'flecks', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 34, bursts: [{ time: 0, count: 10 }],
    maxParticles: 70, lifetime: [0.5, 0.8], speed: [0.5, 1.0], size: [0.03, 0.05],
    shape: { type: 'cone', angle: 30, radius: 0.45 }, velocity: [0.2, 1.1, 0],
    noise: { strength: 0.4, frequency: 1.3, scrollSpeed: 1.4, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Fire: flame tongues (the generated torch loop, its own colour) licking up the funnel at random frames.
    id: 'flames', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 16, bursts: [{ time: 0, count: 5 }],
    maxParticles: 16, lifetime: [0.45, 0.75], speed: [0.3, 0.6], size: [0.26, 0.38], rotation: [-30, -5],
    shape: { type: 'cone', angle: 34, radius: 0.2 }, velocity: [0.3, 1.5, 0],
    noise: { strength: 0.7, frequency: 1.1, scrollSpeed: 1.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FLAME_FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'clip', order: 1 },
  },
  {
    // Lightning: jagged arcs crawling over the funnel (a fast particle thrown about by fine noise, its trail the bolt).
    id: 'arcs', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 30, bursts: [{ time: 0.05, count: 4 }],
    maxParticles: 18, lifetime: [0.16, 0.22], speed: [8, 11], size: [0.22, 0.3],
    shape: { type: 'cone', angle: 40, radius: 0.3 }, velocity: [0, 0.8, 0],
    noise: { strength: 0.2, frequency: 22, scrollSpeed: 4, octaves: 2 },
    trail: { lifetime: 1, width: [[0, 0.5], [0.5, 1.4], [1, 0.4]], colorOverTrail: g([[0, '#ffffff', 0.2], [0.5, '#ffffff', 1], [1, '#ffffff', 1]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 3, order: 1 },
  },

  // Intro: the funnel spins up from its waist and the rope drops to the ground.
  ...(['intro_far', 'intro_up', 'intro_down'] as const).map((id) => ({
    ...funnel(id, id === 'intro_down', id === 'intro_far' ? FAR : NEAR), phase: 'intro' as const, loop: false, rate: 0, maxParticles: 1, lifetime: INTRO + 0.04,
    // The far wall stays behind the body.
    ...(id === 'intro_far' ? { render: { ...funnel(id, false, FAR).render, order: -1 } } : {}),
    sizeOverLifetime: [[0, 0.1], [0.7, 0.9], [1, 1]] as [number, number][],
  })),
  // Outro: the funnel narrows into its axis.
  ...(['outro_far', 'outro_up', 'outro_down'] as const).map((id) => ({
    ...funnel(id, id === 'outro_down', id === 'outro_far' ? FAR : NEAR), phase: 'outro' as const, loop: false, rate: 0, maxParticles: 1, lifetime: END - LOOP_END,
    // The far wall stays behind the body.
    ...(id === 'outro_far' ? { render: { ...funnel(id, false, FAR).render, order: -1 } } : {}),
    sizeOverLifetime: [[0, 1], [0.5, 0.6], [1, 0.1]] as [number, number][],
  })),
  {
    // Outro: the dust it held is let go and drifts off.
    id: 'release', phase: 'outro', anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }],
    maxParticles: 8, lifetime: [0.6, 0.7], speed: [0.3, 0.8], size: [0.5, 0.75], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.8 }, velocity: [-0.2, 0.5, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    textureSheet: MIDLIFE,
    render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: 'shade' },
  },
];

const BASE = ELEMENTS.wind!;

export default defineEffect({
  id: 'vortex/tornado',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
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
    // Dust sheets: the wisps warped by noise so no line stays straight, soft where they meet the ground.
    dust: { nodes: [
      { node: 'distortion', strength: 0.0005, scale: 2, scroll: [0.15, 0.35] },
      { node: 'soft', distance: 0.35 },
    ] },
    // Smoke and dust atlases: their brightness picks the element's body colour (shadowed dust or the lit flank).
    shade: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: times(DUST_SHADE) }, { node: 'soft', distance: 0.4 }] },
    lit: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: times(DUST_LIT) }, { node: 'soft', distance: 0.4 }] },
    // Fire's glow: the flames' orange.
    glow: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: times(RAMPS.fire![2]) }, { node: 'soft', distance: 0.4 }] },
    clip: { nodes: [{ node: 'flipbook', blend: true }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  lights: [{ id: 'steady', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.2], [0.5, 1.6], [1, 1.2]], range: 4 }],
});
