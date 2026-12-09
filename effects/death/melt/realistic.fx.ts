// death/melt, realistic (fire, poison; basic): a unit sags and melts into a steaming pool that shrinks away. A humanoid
// stand-in (legs, torso, shoulders, arms, head as overlapping soft parts with warped, noise-eroded edges) heats from the
// feet up: glowing seams open under a dark crust (anticipation). Then it slumps: each part only sinks, slowly at first
// and faster as it gives way, spreading and eroding as it goes, while molten drips run off its sides and a few heavy
// blobs spatter out, arc under gravity, land and shrink away (impact). A lobed pool (the code-drawn puddle sheet,
// tinted) seeps out from the feet over a soft hot under-glow, cools darker and shrinks to nothing; a faint stain is all
// that is left. Off the body and the pool rises a mid-dark plume (the pre-lit textures/procedural/smoke_plume.png
// clip on a soot ramp for fire, a sickly dark green gas ramp for poison), in staggered sprites that swell, shear
// downwind and outlive everything (linger, dissipation). Fire adds embers riding the heat and a subtle heat haze;
// poison adds bubbles that swell and pop on the pool. Basic tier: small, low saturation. The stand-in is part of the
// preview: in a game the figure layers are the fallback when the unit has no melt shader of its own. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type El = 'fire' | 'poison';
type K = [t: number, color: string, a: number][];
const g = (keys: K): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hidden: Gradient = g([[0, '#000000', 0], [1, '#000000', 0]]);
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));

const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const POOL = { file: 'textures/procedural/zone_puddle_pool.png' } as const;
const BUBBLE = { file: 'textures/procedural/zone_bubble.png' } as const;

/** Plume brightness -> warm soot greys (fire, the meteor's SOOT) or dark sickly green gas (poison). */
const SOOT: Gradient = g([[0, '#141110', 1], [0.6, '#262120', 1], [0.8, '#443c38', 1], [0.93, '#6a615a', 1], [1, '#8a8078', 1]]);
const GAS: Gradient = g([[0, '#10160a', 1], [0.6, '#222e18', 1], [0.8, '#3a4a2a', 1], [0.93, '#5a6c40', 1], [1, '#788a56', 1]]);

// Timing (s).
const T_IMPACT = 0.3;
const T_LINGER = 1.3;
const T_DISS = 2.6;
const END = 3.6;

/** Per-element look: body crust, hot seams, pool tint (hot -> cooled), drips. */
type Look = { core: string; crust: string; crustHot: string; seam: [string, string, string]; poolHot: string; poolMid: string; poolCool: string; glow: string; drip: [string, string, string] };
const LOOKS: Record<El, Look> = {
  fire: {
    core: '#ffd27a', crust: '#4e403a', crustHot: '#34241e', seam: ['#fff2c8', '#ffb23a', '#a3200c'],
    poolHot: '#d4823e', poolMid: '#5e2c18', poolCool: '#261a16', glow: '#c8501a',
    drip: ['#ffdc9a', '#d86a24', '#4a2418'],
  },
  poison: {
    core: '#e0f480', crust: '#444a3a', crustHot: '#2e3a24', seam: ['#f4fcc8', '#b4e040', '#3f6a14'],
    poolHot: '#c4e060', poolMid: '#4e6a22', poolCool: '#26321a', glow: '#6a9a22',
    drip: ['#e2f29a', '#8cb42e', '#2e4418'],
  },
};

// ---- the figure ----
const PART_LIFT = 0.05;
const PART_LIFE = 1.3;
/** Sag of `d` m over the part's life that starts slow and speeds up as the body gives way: [v0 y, gravity]. */
const sag = (d: number, v0 = 0.12): [number, number] => [-v0, (2 * (d - v0 * PART_LIFE)) / (PART_LIFE * PART_LIFE)];
type Part = { id: string; at: Vec3; w: number; v: Vec3; g: number; stretch?: number; spread: number; heat: number };
const DRIFT = 0.01;
// Parts overlap (head sunk into a neck, arms as two blobs each against the torso), no sideways velocity: the body
// slumps straight down and only spreads slowly in width as it pools.
const PARTS: Part[] = [
  ...([-1, 1] as const).map((sx): Part => ({ id: `leg_${sx > 0 ? 'r' : 'l'}`, at: [0.1 * sx, 0, 0], w: 0.2, v: [0, -DRIFT, 0], g: 0, stretch: 0.44 / DRIFT, spread: 1.5, heat: 0.04 })),
  { id: 'belly', at: [0, 0.66, 0.01], w: 0.46, v: [0, sag(0.5, 0.2)[0], 0], g: sag(0.5, 0.2)[1], spread: 1.3, heat: 0.1 },
  { id: 'chest', at: [0, 0.98, 0.015], w: 0.52, v: [0, sag(0.8, 0.3)[0], 0], g: sag(0.8, 0.3)[1], spread: 1.2, heat: 0.15 },
  ...([-1, 1] as const).map((sx): Part => ({ id: `shoulder_${sx > 0 ? 'r' : 'l'}`, at: [0.16 * sx, 1.15, 0.02], w: 0.3, v: [0, sag(1.0, 0.35)[0], 0], g: sag(1.0, 0.35)[1], spread: 1.1, heat: 0.18 })),
  ...([-1, 1] as const).map((sx): Part => ({ id: `arm_${sx > 0 ? 'r' : 'l'}`, at: [0.23 * sx, 0.9, 0.03], w: 0.18, v: [0, sag(0.75, 0.3)[0], 0], g: sag(0.75, 0.3)[1], spread: 1.0, heat: 0.14 })),
  ...([-1, 1] as const).map((sx): Part => ({ id: `hand_${sx > 0 ? 'r' : 'l'}`, at: [0.22 * sx, 0.64, 0.03], w: 0.17, v: [0, sag(0.5, 0.2)[0], 0], g: sag(0.5, 0.2)[1], spread: 1.0, heat: 0.12 })),
  { id: 'neck', at: [0.01, 1.27, 0.02], w: 0.22, v: [0, sag(1.12, 0.4)[0], 0], g: sag(1.12, 0.4)[1], spread: 1.1, heat: 0.2 },
  { id: 'head', at: [0.02, 1.42, 0.02], w: 0.3, v: [0, sag(1.3, 0.45)[0], 0], g: sag(1.3, 0.45)[1], spread: 1.0, heat: 0.22 },
];
const FIG = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: 'crust' };

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}

/** Drip carriers: [x, y, z, time in impact] where a drip runs off the body (lower as it sags). */
const DRIPS: [number, number, number, number][] = [
  [-0.22, 0.95, 0.15, 0.0], [0.24, 0.8, 0.15, 0.12], [-0.25, 0.62, 0.15, 0.26], [0.27, 0.48, 0.15, 0.4], [-0.28, 0.34, 0.15, 0.55], [0.3, 0.22, 0.15, 0.7],
];

const build = (el: El): Emitter[] => {
  const L = LOOKS[el];
  const fire = el === 'fire';
  // Hot at the melt peak, cooling through red to a dark residue that stays to the end.
  const pool = g([[0, L.poolHot, 0], [0.04, L.poolHot, 0.95], [0.18, L.poolHot, 0.95], [0.35, L.poolMid, 0.92], [0.6, L.poolCool, 0.88], [1, L.poolCool, 0.7]]);
  return [
    // ---- ground: a faint stain, the hot under-glow, the pool ----
    em({
      id: 'stain', phase: 'impact', lifetime: END - T_IMPACT - 0.02, size: 1.9, rotation: 35, bursts: [{ time: 0.1, count: 1 }],
      colorOverLifetime: fire
        ? g([[0, '#1c1412', 0], [0.2, '#1c1412', 0.5], [1, '#1c1412', 0.5]])
        : g([[0, '#1a2210', 0], [0.2, '#1a2210', 0.45], [1, '#1a2210', 0.45]]),
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.85]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -3 },
    }),
    em({
      id: 'pool', phase: 'impact', lifetime: END - T_IMPACT - 0.03, size: 1.6, rotation: 25, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: pool,
      sizeOverLifetime: [[0, 0.2], [0.3, 0.95], [0.45, 1], [1, 0.8]],
      render: { mode: 'horizontal', texture: POOL, blend: 'alpha', intensity: 1, material: 'liquid', order: -2 },
    }),
    em({
      id: 'pool_b', phase: 'impact', lifetime: END - T_IMPACT - 0.38, size: 1.0, rotation: 140, bursts: [{ time: 0.35, count: 1 }],
      velocity: [0.1, 0, 0.08],
      colorOverLifetime: pool,
      sizeOverLifetime: [[0, 0.2], [0.3, 1], [1, 0.75]],
      render: { mode: 'horizontal', texture: POOL, blend: 'alpha', intensity: 1, material: 'liquid', order: -2 },
    }),
    // The white-hot core of the melt at the feet: two or three frames near white, then orange and gone.
    em({
      id: 'pool_core', phase: 'anticipation', lifetime: 1.75, size: 0.62, rotation: 60, bursts: [{ time: 0.2, count: 1 }],
      colorOverLifetime: g([[0, L.seam[0], 0], [0.06, L.seam[0], 0.95], [0.5, L.seam[0], 0.9], [0.72, L.core, 0.75], [0.88, L.seam[1], 0.45], [1, L.seam[2], 0]]),
      sizeOverLifetime: [[0, 0.4], [0.25, 0.9], [0.7, 1.1], [1, 0.8]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.1, material: 'glow', order: -1 },
    }),
    em({
      id: 'underglow', phase: 'anticipation', lifetime: 2.4, size: 1.3, rotation: 10, bursts: [{ time: 0.1, count: 1 }],
      colorOverLifetime: g([[0, L.glow, 0], [0.15, L.glow, 0.24], [0.45, L.glow, 0.18], [0.8, L.glow, 0.05], [1, L.glow, 0]]),
      sizeOverLifetime: [[0, 0.5], [0.4, 1.1], [1, 0.5]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: -1 },
    }),
    // ---- plume (fire soot / poison gas): few large pre-lit sprites, staggered, growing and shearing downwind ----
    ...(['soot', 'gas', 'soot_late', 'gas_late'] as const).map((id) => em({
      id, phase: id.endsWith('late') ? 'linger' : 'impact', maxParticles: 8,
      bursts: id.endsWith('late') ? [{ time: 0.2, count: 1 }, { time: 0.75, count: 1 }] : [{ time: 0.05, count: 1 }, { time: 0.4, count: 1 }, { time: 0.8, count: 1 }],
      lifetime: [1.8, 2.1], speed: [0.05, 0.15], size: [1.5, 1.9], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.3 },
      velocity: [0.3, 0.78, 0.04], noise: { strength: 0.18, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 },
      colorOverLifetime: only(id.startsWith(fire ? 'soot' : 'gas'), w([[0, 0], [0.25, 0.62], [0.55, 0.55], [0.85, 0.2], [1, 0]])),
      sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.5]],
      textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
      render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: id.startsWith('soot') ? 'plume' : 'gas', order: -1 },
    })),
    // ---- the figure: hidden carriers place each part; the parts sag, spread and erode ----
    ...PARTS.map((q) => em({
      id: `${q.id}_at`, phase: 'anticipation', lifetime: PART_LIFT, size: 0.01, velocity: carry(q.at, PART_LIFT),
      subEmitters: [{ trigger: 'death', emitter: q.id }, { trigger: 'death', emitter: `${q.id}_seam` }], colorOverLifetime: hidden,
      render: FIG,
    })),
    ...PARTS.map((q) => em({
      id: q.id, sub: true, lifetime: PART_LIFE, size: q.w, velocity: q.v, gravity: q.g,
      colorOverLifetime: g([[0, L.crust, 1], [q.heat + 0.15, L.crust, 1], [0.6, L.crustHot, 1], [0.85, L.crustHot, 0.8], [1, L.crustHot, 0]]),
      sizeOverLifetime: [[0, 1], [0.45, 1.05], [0.85, q.spread], [1, q.spread * 0.75]],
      render: q.stretch === undefined ? FIG : { ...FIG, mode: 'stretched', stretch: q.stretch },
    })),
    // Hot seams glowing through the crust, opening from the feet up and dying as the body pools.
    ...PARTS.map((q) => em({
      id: `${q.id}_seam`, sub: true, lifetime: PART_LIFE, size: q.w * 0.95, velocity: q.v, gravity: q.g, rotation: [0, 360],
      colorOverLifetime: g([[0, L.seam[2], 0], [q.heat, L.seam[1], 0.4], [q.heat + 0.2, L.seam[0], 0.9], [0.55, L.seam[1], 0.75], [0.8, L.seam[2], 0.4], [1, L.seam[2], 0]]),
      sizeOverLifetime: [[0, 0.9], [0.45, 0.95], [0.85, q.spread * 0.95], [1, q.spread * 0.6]],
      render: q.stretch === undefined
        ? { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'seams', order: 1 }
        : { mode: 'stretched', stretch: q.stretch, texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'seams', order: 1 },
    })),
    // ---- drips running off the sides, and heavy blobs that spatter out, land and shrink away ----
    ...DRIPS.map(([x, y, z, t], i) => em({
      id: `drip_at_${i}`, phase: 'impact', lifetime: 0.05, size: 0.01, bursts: [{ time: t, count: 1 }],
      velocity: carry([x, y, z], 0.05), subEmitters: [{ trigger: 'death', emitter: 'drip' }], colorOverLifetime: hidden,
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    })),
    em({
      id: 'drip', sub: true, lifetime: 0.9, size: 0.09, velocity: [0, -0.4, 0], gravity: 3, maxParticles: 8,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
      colorOverLifetime: g([[0, L.drip[0], 1], [0.3, L.drip[1], 1], [0.75, L.drip[2], 0.9], [1, L.drip[2], 0]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'spatter', phase: 'impact', maxParticles: 14, bursts: [{ time: 0.15, count: 4 }, { time: 0.45, count: 4 }, { time: 0.8, count: 3 }],
      lifetime: [1.1, 1.4], speed: [0.5, 1.0], size: [0.06, 0.1], shape: { type: 'sphere', radius: 0.18 },
      velocity: [0, 1.5, 0], gravity: 6, collision: { plane: 'ground', bounce: 0.1, dampen: 0.9, lifetimeLoss: 0 },
      colorOverLifetime: g([[0, L.drip[0], 1], [0.2, L.drip[1], 1], [0.55, L.drip[2], 1], [0.85, L.drip[2], 0.8], [1, L.drip[2], 0]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // ---- element flavour ----
    ...(['impact', 'linger'] as const).map((ph) => em({
      id: ph === 'impact' ? 'embers' : 'embers_late', phase: ph, maxParticles: 24, rate: ph === 'impact' ? 9 : 5, loop: true, bursts: [{ time: 0, count: 4 }],
      lifetime: [0.9, 1.4], speed: [0.1, 0.35], size: [0.022, 0.035], shape: { type: 'sphere', radius: 0.35 },
      velocity: [0.12, 0.8, 0], noise: { strength: 0.35, frequency: 1.4, scrollSpeed: 0.5, octaves: 2 },
      colorOverLifetime: only(fire, g([[0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#d0501a', 0.9], [1, '#6a1c0a', 0]])),
      render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
    })),
    ...(['impact', 'linger'] as const).map((ph) => em({
      id: ph === 'impact' ? 'bubbles' : 'bubbles_late', phase: ph, maxParticles: 14, rate: ph === 'impact' ? 6 : 4, loop: true, bursts: [{ time: 0.3, count: 2 }],
      lifetime: [0.7, 1.0], size: [0.1, 0.17], rotation: [0, 360], shape: { type: 'sphere', radius: ph === 'impact' ? 0.4 : 0.28 },
      velocity: [0, -40, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
      colorOverLifetime: only(!fire, g([[0, '#a8c450', 0], [0.06, '#a8c450', 0], [0.1, '#a8c450', 0.9], [0.85, '#c8e070', 0.95], [1, '#e0f0a0', 0]])),
      sizeOverLifetime: [[0, 0.1], [0.85, 1], [1, 1.25]],
      render: { mode: 'billboard', texture: BUBBLE, blend: 'alpha', intensity: 1, order: 1 },
    })),
    em({
      id: 'haze', phase: 'anticipation', lifetime: 2.3, size: 1.4, bursts: [{ time: 0.1, count: 1 }], velocity: [0, 0.12, 0],
      colorOverLifetime: only(fire, w([[0, 0], [0.15, 1], [0.7, 0.8], [1, 0]])),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 3 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'death/melt',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads('fire') }, poison: { gradients: grads('poison') } },
  materials: {
    // The body crust: soft overlapping parts, gently warped and running downward (no hard eroded cut).
    crust: { nodes: [{ node: 'distortion', strength: 0.06, scale: 1.2, scroll: [0, -0.25] }, { node: 'soft', distance: 0.2 }] },
    // Hot seams: the noise cut into thin glowing patches that run downward.
    seams: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.4, scroll: [0, -0.4] },
      { node: 'noise', scale: 1.1, scroll: [0, -0.3], octaves: 3, seed: 21 },
      { node: 'dissolve', from: 0.42, to: 0.58, edge: 0.2, edgeColor: '#000000' },
    ] },
    // The pool sheet: ripples wobble and the edge creeps.
    liquid: { nodes: [{ node: 'distortion', strength: 0.03, scale: 2.4, scroll: [0.03, 0.045] }] },
    // The stain: a soft, warped smudge (no hard eroded edge).
    stain: { nodes: [{ node: 'distortion', strength: 0.25, scale: 1.3, scroll: [0, 0] }] },
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    gas: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: GAS }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: build('fire'),
  lights: [
    { id: 'heat', anchor: 'target', phase: 'anticipation', color: 'element', intensity: [[0, 0.2], [1, 1.2]], range: 3 },
    { id: 'melt', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.2], [0.4, 1.6], [1, 0.9]], range: 3 },
    { id: 'pool', anchor: 'target', phase: 'linger', color: 'element', intensity: [[0, 0.9], [1, 0]], range: 2.5 },
  ],
  rigView: 'elevated',
});
