// death/disintegrate, realistic (fire, lightning; basic): a unit burns away into glowing specks that lift off and fade,
// leaving almost nothing. A humanoid stand-in (legs, torso, shoulders, arms, head as overlapping soft parts, the same
// layout as death/melt) chars from the head down: a noise-driven burn front eats through each part (dissolve over the
// part's life), a thin dark char line at its edge and, under the body, a hot glowing band just behind the front (the
// same part, same noise, a lagging threshold). Off the burning front pour fine specks, alpha blended with a
// darker body so they also read on a light ground: they flare, lift on the heat faster and faster, wander, cool down
// the element ramp and wink out. A few charred chips break off, arc down under gravity, land and shrink away. A
// mid-dark soot column (the pre-lit textures/procedural/smoke_column_a/_b clips on a soot ramp) climbs off the body,
// swells and shears downwind and outlives everything. Fire adds small flame licks on the burning body (the generated
// torch clip on a desaturated blackbody ramp) and a faint heat haze; lightning adds short forked arcs crawling over the
// body (the procedural storm_bolt channels, a new fork every beat) and short blue sparks. Charred ash flakes (weather/ash's
// tumbling clip) lift with the specks. A soft glow on the ground under the burn and a faint
// scorch that stays. Basic tier: small, low saturation. The stand-in is part of the preview: in a game the figure layers
// are the fallback when the unit has no dissolve shader of its own. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type El = 'fire' | 'lightning';
type K = [t: number, color: string, a: number][];
const g = (keys: K): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hidden: Gradient = g([[0, '#000000', 0], [1, '#000000', 0]]);
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));

const COLUMN_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COLUMN_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const FLAKE = { file: 'textures/procedural/weather_ash_flakes.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
/** The generated torch clip: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

/** Column brightness -> soot greys (sky_strike/meteor SOOT): never pale. */
const SOOT: Gradient = g([[0, '#262220', 1], [0.45, '#46403c', 1], [1, '#7e766f', 1]]);
/** Body noise -> a mottled dark crust (the same noise drives the burn: the dark troughs go first). */
const CRUST: Gradient = g([[0, '#1a1817', 1], [0.35, '#2c2826', 1], [0.6, '#433d39', 1], [1, '#5e5652', 1]]);
/** Ash flake value -> charred body to a warm lit edge (weather/ash FLAKE_DARK). */
const FLAKE_DARK: Gradient = g([[0, '#1a1513', 1], [0.5, '#2f2723', 1], [0.85, '#55463d', 1], [1, '#9a6a48', 1]]);
/** Torch clip brightness -> desaturated blackbody (environment_loop/embers). */
const BLACKBODY: Gradient = g([[0, '#2e221c', 1], [0.12, '#5a2814', 1], [0.28, '#a8582a', 1], [0.45, '#dc9a52', 1], [0.62, '#f4d08e', 1], [0.78, '#fff4dc', 1]]);

// Timing (s).
const T_BURN = 0.2;
const T_LINGER = 1.6;
const T_DISS = 2.3;
const END = 3.3;

/** Per-element look. `ramp` is taxonomy/element.yaml, dark to light (muted a little for basic). */
type Look = { ramp: [string, string, string, string, string]; chip: [string, string]; scorch: string; glow: string };
const LOOKS: Record<El, Look> = {
  fire: {
    ramp: ['#3a0e0a', '#9a2a12', '#e06420', '#f8b448', '#fff0cc'],
    chip: ['#b85a2a', '#4e423c'], scorch: '#1a1210', glow: '#b8501c',
  },
  lightning: {
    ramp: ['#201c44', '#5450b8', '#90a4f0', '#cfdcff', '#f8faff'],
    chip: ['#7a84c0', '#46444e'], scorch: '#14141c', glow: '#5a64c8',
  },
};

// ---- the figure (death/melt's layout, standing) ----
/** [id, at, width, life, rotation]: shorter life burns away sooner, so the body goes from the head down. */
type Part = { id: string; at: Vec3; w: number; life: number; rot: number; leg?: boolean };
const PARTS: Part[] = [
  ...([-1, 1] as const).map((sx): Part => ({ id: `leg_${sx > 0 ? 'r' : 'l'}`, at: [0.1 * sx, 0, 0], w: 0.2, life: 1.3, rot: 0, leg: true })),
  { id: 'belly', at: [0, 0.66, 0.01], w: 0.46, life: 1.2, rot: 40 },
  { id: 'chest', at: [0, 0.98, 0.015], w: 0.52, life: 1.08, rot: 110 },
  ...([-1, 1] as const).map((sx): Part => ({ id: `shoulder_${sx > 0 ? 'r' : 'l'}`, at: [0.16 * sx, 1.15, 0.02], w: 0.3, life: 0.98, rot: 200 + 60 * sx })),
  ...([-1, 1] as const).map((sx): Part => ({ id: `arm_${sx > 0 ? 'r' : 'l'}`, at: [0.23 * sx, 0.9, 0.03], w: 0.18, life: 1.04, rot: 150 + 40 * sx })),
  ...([-1, 1] as const).map((sx): Part => ({ id: `hand_${sx > 0 ? 'r' : 'l'}`, at: [0.22 * sx, 0.64, 0.03], w: 0.17, life: 1.12, rot: 300 + 30 * sx })),
  { id: 'neck', at: [0.01, 1.27, 0.02], w: 0.22, life: 0.92, rot: 20 },
  { id: 'head', at: [0.02, 1.42, 0.02], w: 0.3, life: 0.86, rot: 280 },
];
const LEG_V = 0.01;
const LEG_STRETCH = 0.44 / LEG_V;
const CL = 0.05; // carrier life
/** Hidden carriers share the specks' render, so they cost no extra draw call. */
const CARRIER_RENDER = { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 } as const;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
const partRender = (q: Part, base: Emitter['render']): Emitter['render'] =>
  q.leg ? { ...base, mode: 'stretched', stretch: LEG_STRETCH } : base;
const BODY = { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, material: 'char' } as const;
const EMBERS = { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1.25, material: 'burn' } as const;

/** Speck sources: [height, sphere radius, first time, last time, bursts]: the front runs from the head down. */
const SOURCES: [y: number, r: number, t0: number, t1: number][] = [
  [1.38, 0.15, 0.0, 0.52],
  [1.08, 0.24, 0.1, 0.7],
  [0.78, 0.24, 0.2, 0.85],
  [0.45, 0.2, 0.3, 0.95],
  [0.18, 0.14, 0.4, 1.05],
];
const STEP_T = 0.04;
const times = (t0: number, t1: number): { time: number; count: number }[] => {
  const out: { time: number; count: number }[] = [];
  for (let t = t0, i = 0; t <= t1 + 1e-6; t += STEP_T, i++) out.push({ time: +t.toFixed(3), count: 1 + (i % 3 === 0 ? 1 : 0) });
  return out;
};

const build = (el: El): Emitter[] => {
  const L = LOOKS[el];
  const R = L.ramp;
  const fire = el === 'fire';
  const bolt = el === 'lightning';
  return [
    // ---- ground: the faint scorch that stays, the glow under the burn ----
    em({
      id: 'scorch', phase: 'anticipation', lifetime: END - 0.12, size: 1.3, rotation: 35, bursts: [{ time: 0.1, count: 1 }],
      colorOverLifetime: g([[0, L.scorch, 0], [0.25, L.scorch, 0.7], [0.8, L.scorch, 0.62], [1, L.scorch, 0.5]]),
      sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.05]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -2 },
    }),
    em({
      id: 'ground_glow', phase: 'anticipation', lifetime: 1.6, size: 1.5, rotation: 10, bursts: [{ time: 0.08, count: 1 }],
      colorOverLifetime: g([[0, L.glow, 0], [0.15, L.glow, 0.3], [0.5, L.glow, 0.22], [0.8, L.glow, 0.08], [1, L.glow, 0]]),
      sizeOverLifetime: [[0, 0.6], [0.4, 1.05], [1, 0.7]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
    }),
    // ---- soot column: few large pre-lit sprites (a and b mixed), staggered, swelling and shearing downwind ----
    ...([['smoke_a', COLUMN_A, [{ time: 0.05, count: 1 }, { time: 0.38, count: 1 }, { time: 0.7, count: 1 }, { time: 1.05, count: 1 }]], ['smoke_b', COLUMN_B, [{ time: 0.2, count: 1 }, { time: 0.55, count: 1 }, { time: 0.88, count: 1 }, { time: 1.25, count: 1 }]]] as const)
      .flatMap(([id, tex, bursts]) => [em({
        id: `${id}_at`, phase: 'impact', lifetime: CL, size: 0.01, maxParticles: 4, bursts: [...bursts],
        shape: { type: 'sphere', radius: 0.1 }, velocity: carry([0, 0.8, 0], CL), colorOverLifetime: hidden,
        subEmitters: [{ trigger: 'death', emitter: id }], render: CARRIER_RENDER,
      }), em({
        id, sub: true, maxParticles: 6,
        lifetime: [1.8, 2.1], speed: [0.02, 0.06], size: [0.9, 1.15], rotation: [-8, 8], shape: { type: 'sphere', radius: 0.08 },
        velocity: [0.16, 0.55, 0.02], noise: { strength: 0.08, frequency: 0.5, scrollSpeed: 0.2, octaves: 1 },
        colorOverLifetime: w([[0, 0], [0.2, 0.34], [0.55, 0.3], [0.85, 0.1], [1, 0]]),
        sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.4]],
        textureSheet: { cols: 8, rows: 8, frames: 56, mode: 'lifetime', cycles: 1 },
        render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
      })]),
    // ---- the figure: hidden carriers place each part; the glow under it, the charring body over it ----
    ...PARTS.map((q) => em({
      id: `${q.id}_at`, phase: 'anticipation', lifetime: CL, size: 0.01, velocity: carry(q.at, CL),
      subEmitters: [{ trigger: 'death', emitter: `${q.id}_glow` }, { trigger: 'death', emitter: q.id }], colorOverLifetime: hidden,
      render: CARRIER_RENDER,
    })),
    // The hot band: the same part and noise, a threshold that lags the body's, so it shows just behind the burn front.
    ...PARTS.map((q) => em({
      id: `${q.id}_glow`, sub: true, lifetime: q.life, size: q.w, rotation: q.rot,
      velocity: q.leg ? [0, -LEG_V, 0] : [0, 0.02, 0],
      colorOverLifetime: fire
        ? g([[0, R[3], 0], [0.18, R[3], 0.7], [0.32, R[4], 1], [0.55, R[3], 1], [0.78, R[2], 1], [0.92, R[1], 0.8], [1, R[1], 0]])
        : g([[0, R[3], 0], [0.18, R[3], 0.7], [0.32, R[4], 1], [0.45, R[3], 1], [0.65, R[2], 1], [0.85, R[1], 0.9], [1, R[1], 0]]),
      render: partRender(q, EMBERS),
    })),
    ...PARTS.map((q) => em({
      id: q.id, sub: true, lifetime: q.life, size: q.w, rotation: q.rot,
      velocity: q.leg ? [0, -LEG_V, 0] : [0, 0.02, 0],
      colorOverLifetime: w([[0, 1], [1, 1]]),
      render: partRender(q, BODY),
    })),
    // ---- specks off the burning front ----
    ...SOURCES.map(([y, r, t0, t1], i) => em({
      id: `src_${i}`, phase: 'impact', lifetime: CL, size: 0.01, maxParticles: 12, bursts: times(t0, t1),
      shape: { type: 'sphere', radius: r }, velocity: carry([0, y, 0], CL), colorOverLifetime: hidden,
      subEmitters: [{ trigger: 'death', emitter: 'specks' }, { trigger: 'death', emitter: 'motes' }, { trigger: 'death', emitter: 'ash' }],
      render: CARRIER_RENDER,
    })),
    // Specks: tiny, flaring once, lifting faster and faster on the heat, cooling down the ramp, gone.
    em({
      id: 'specks', sub: true, maxParticles: 260, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.7, 1.3], speed: [0.05, 0.3], size: [0.022, 0.036], shape: { type: 'sphere', radius: 0.06 },
      velocity: [0.1, 0.25, 0], gravity: -1.6, noise: { strength: 0.45, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
      colorOverLifetime: g([[0, R[4], 0], [0.05, R[4], 1], [0.15, R[3], 1], [0.38, R[2], 1], [0.65, R[1], 0.9], [1, R[0], 0]]),
      sizeOverLifetime: [[0, 0.6], [0.1, 1.2], [0.6, 1], [1, 0.4]],
      render: CARRIER_RENDER,
    }),
    // Motes: a few larger, slower, dimmer flakes of the body (darker), so the cloud has depth.
    em({
      id: 'motes', sub: true, maxParticles: 60, bursts: [{ time: 0, count: 1 }],
      lifetime: [1.1, 1.6], speed: [0.02, 0.12], size: [0.03, 0.05], shape: { type: 'sphere', radius: 0.08 },
      velocity: [0.14, 0.18, 0], gravity: -0.7, noise: { strength: 0.3, frequency: 1.1, scrollSpeed: 0.4, octaves: 2 },
      colorOverLifetime: g([[0, R[3], 0], [0.08, R[3], 0.9], [0.3, R[2], 0.85], [0.65, R[1], 0.7], [1, R[0], 0]]),
      sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 0.5]],
      render: CARRIER_RENDER,
    }),
    // Ash: charred flakes of the body (weather/ash's tumbling clip on its dark flake ramp), lifting slower than the
    // specks and rocking as they go, so the burn also reads as matter on a light ground.
    em({
      id: 'ash', sub: true, maxParticles: 120, bursts: [{ time: 0, count: 2 }],
      lifetime: [1.1, 1.7], speed: [0.05, 0.25], size: [0.045, 0.075], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
      velocity: [0.12, 0.2, 0], gravity: -0.8, noise: { strength: 0.5, frequency: 0.9, scrollSpeed: 0.6, octaves: 2 },
      colorOverLifetime: w([[0, 0], [0.08, 0.95], [0.6, 0.85], [1, 0]]),
      sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 0.7]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 14, startFrame: [0, 63] },
      render: { mode: 'billboard', texture: FLAKE, blend: 'alpha', intensity: 1, material: 'flake', order: 1 },
    }),
    // ---- element flavour ----
    // Fire: crackling sparks with a darker warm body; lightning: short fast blue sparks jumping off the body.
    em({
      id: 'sparks', phase: 'impact', maxParticles: 24, bursts: [{ time: 0.1, count: 4 }, { time: 0.35, count: 4 }, { time: 0.6, count: 3 }, { time: 0.8, count: 3 }],
      lifetime: fire ? [0.5, 0.8] : [0.12, 0.25], speed: fire ? [0.6, 1.3] : [2, 3.5], size: [0.016, 0.026],
      shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.0, 0], gravity: fire ? 3 : 0,
      colorOverLifetime: g([[0, R[4], 1], [0.3, R[3], 1], [0.7, R[2], 0.9], [1, R[1], 0]]),
      render: { ...CARRIER_RENDER, stretch: fire ? 0.05 : 0.08 },
    }),
    // Charred chips: break off, arc down under gravity, land, shrink away.
    em({
      id: 'chips', phase: 'impact', maxParticles: 10, bursts: [{ time: 0.25, count: 3 }, { time: 0.5, count: 3 }, { time: 0.75, count: 2 }],
      lifetime: [1.2, 1.6], speed: [0.4, 0.9], size: [0.05, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 },
      velocity: [0, 1.6, 0], gravity: 7, collision: { plane: 'ground', bounce: 0.2, dampen: 0.8, lifetimeLoss: 0.1 },
      colorOverLifetime: g([[0, L.chip[0], 0], [0.03, L.chip[0], 1], [0.2, L.chip[1], 1], [0.85, L.chip[1], 1], [1, L.chip[1], 0.6]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Fire: small flame licks on the burning body, each on its own frame, size and lean.
    em({
      id: 'lick_at', phase: 'impact', lifetime: CL, size: 0.01, maxParticles: 8,
      bursts: [{ time: 0.02, count: 2 }, { time: 0.22, count: 2 }, { time: 0.42, count: 2 }, { time: 0.64, count: 1 }],
      shape: { type: 'sphere', radius: 0.2 }, velocity: carry([0, 0.85, 0], CL), colorOverLifetime: hidden,
      subEmitters: [{ trigger: 'death', emitter: 'licks' }], render: CARRIER_RENDER,
    }),
    em({
      id: 'licks', sub: true, maxParticles: 10, lifetime: [0.45, 0.7], size: [0.28, 0.42], rotation: [-10, 10],
      velocity: [0, 0.35, 0],
      colorOverLifetime: only(fire, w([[0, 0], [0.15, 0.85], [0.6, 0.7], [1, 0]])),
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.7]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip', order: 1 },
    }),
    // Lightning: short forked arcs crawling over the burning body, a new fork every beat, each flickering out.
    em({
      id: 'arc_at', phase: 'impact', lifetime: CL, size: 0.01, maxParticles: 6,
      bursts: [0, 0.07, 0.16, 0.22, 0.3, 0.41, 0.48, 0.58, 0.7, 0.8, 0.95].map((time, i) => ({ time, count: i % 3 === 1 ? 2 : 1 })),
      shape: { type: 'sphere', radius: 0.42 }, velocity: carry([0, 0.85, 0], CL), colorOverLifetime: hidden,
      subEmitters: [{ trigger: 'death', emitter: 'arcs' }], render: CARRIER_RENDER,
    }),
    em({
      id: 'arcs', sub: true, maxParticles: 8, lifetime: [0.06, 0.1], size: [0.3, 0.48], rotation: [0, 360],
      colorOverLifetime: only(bolt, g([[0, R[4], 1], [0.35, R[3], 0.9], [0.6, R[4], 0.8], [1, R[2], 0]])),
      textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
      render: { mode: 'billboard', texture: BOLT, blend: 'additive', intensity: 2, order: 2 },
    }),
    em({
      id: 'haze', phase: 'anticipation', lifetime: 1.8, size: 1.5, bursts: [{ time: 0.1, count: 1 }], velocity: [0, 0.5, 0],
      colorOverLifetime: only(fire, w([[0, 0], [0.2, 1], [0.7, 0.7], [1, 0]])),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 3 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'death/disintegrate',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_BURN },
    { name: 'impact', start: T_BURN, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads('fire') }, lightning: { gradients: grads('lightning') } },
  materials: {
    // The body: a soft, slightly warped part that the burn front eats through (noise threshold over its life), with a
    // thin dark char line at the front.
    char: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.7, scroll: [0, 0], octaves: 3, seed: 17 },
      { node: 'ramp', input: 'mask', gradient: CRUST },
      { node: 'dissolve', from: 0.02, to: 1, edge: 0.05, edgeColor: '#120c0a' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The hot band under it: the same noise, a lagging threshold, charring to black at its own edge.
    burn: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.7, scroll: [0, 0], octaves: 3, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.78, edge: 0.1, edgeColor: '#140c0a' },
    ] },
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.2 }] },
    flake: { nodes: [{ node: 'ramp', input: 'luma', gradient: FLAKE_DARK }, { node: 'soft', distance: 0.3 }] },
    // The scorch: a soft, warped smudge (no hard eroded edge).
    stain: { nodes: [{ node: 'distortion', strength: 0.1, scale: 0.9, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: build('fire'),
  lights: [
    { id: 'burn', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.2], [0.4, 1.4], [1, 0.3]], range: 3 },
    { id: 'heat', anchor: 'target', phase: 'anticipation', color: 'element', intensity: [[0, 0.2], [1, 1.2]], range: 3 },
  ],
  rigView: 'elevated',
});
