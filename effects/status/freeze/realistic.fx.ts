// status/freeze, realistic (ice, basic): a unit frozen solid. Proc (freeze-in): frost crackles over the body (a dense
// burst of short white-blue streaks), a cold bloom over the ice, a puff of frost vapour, and the ice grows in:
// three jagged hexagonal bipyramids of uneven size and lean swell from the body's centre into a faceted cocoon. Loop:
// the ice holds: each facet is thick blue-teal ice (denser where it turns edge-on, a fresnel falloff) with a thin cold
// rim on the edges; glints run up the facets, cold vapour pours off the ice, sinks to the ground and creeps out, and a
// few frost motes drift. Outro (broken): the cocoon shatters into angular ice chips (code-drawn faceted sprite,
// tools/textures/procedural/freeze_chip.py) that are thrown out, fall, bounce once and die, with fine ice dust, a
// short pale flash and a last puff of vapour. Low saturation, small. The loop layers emit through the seam and are
// prewarmed; the loop ice is a steady copy handed over at the wrap. Numbers are art, tuned by eye on the renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const flat = (color: string, a: number): Gradient => g([0, color, a], [1, color, a]);
/** taxonomy/element.yaml ice ramp, dark to light: #0c2438 #2a6f9c #5ec4e6 #b5ebf7 #f2fcff. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const CHIP = { file: 'textures/procedural/freeze_chip.png' } as const;

const GROW = 0.35;
const LOOP_END = 4.4;
const END = 5;
const PERIOD = LOOP_END - GROW;
/** One sim step: copies hand over within it, so a shard never doubles up in a sampled frame. */
const STEP = 0.02;

/** A half of a bipyramid: a hexagonal cone from the body's centre, `tilt` in degrees, `s` its scale. */
type Half = { tilt: [number, number, number]; s: number; rim: boolean };
const HALVES: Half[] = [
  { tilt: [12, 0, 15], s: 1, rim: true },
  { tilt: [158, 20, -22], s: 1, rim: true },
  { tilt: [18, 40, -28], s: 0.8, rim: true },
  { tilt: [208, 70, 26], s: 0.78, rim: true },
  { tilt: [-20, -35, 34], s: 0.72, rim: true },
  { tilt: [160, -50, -30], s: 0.74, rim: true },
];
const cone = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 6 });
const BODY = cone(0.42, 0.92);
const RIM = cone(0.424, 0.925);

const ICE_BODY = '#1d4a66';
const RIM_C = '#cdeef8';

function shards(phase: 'proc' | 'loop'): Emitter[] {
  const timing = phase === 'proc'
    ? { loop: false, lifetime: GROW + STEP, bursts: [{ time: 0.04, count: 1 }] }
    : { loop: true, lifetime: PERIOD + STEP, bursts: [{ time: 0, count: 1 }] };
  // The ice grows in fast, with a small overshoot settling back.
  const grow = phase === 'proc' ? { sizeOverLifetime: [[0, 0.15], [0.55, 1.04], [0.8, 0.99], [1, 1]] as [number, number][] } : {};
  const base = { anchor: 'source' as const, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'local' as const, maxParticles: 2 };
  const body = HALVES.map((h, i): Emitter => ({
    ...base, ...timing, ...grow, id: `ice_${phase}_${i}`, phase, size: h.s, rotation3d: h.tilt,
    colorOverLifetime: phase === 'proc' ? g([0, I[3], 0.9], [0.5, ICE_BODY, 0.8], [1, ICE_BODY, 0.8]) : flat(ICE_BODY, 0.8),
    render: { mode: 'mesh', mesh: BODY, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', material: 'ice' },
  }));
  const rim = phase === 'proc' ? [] : HALVES.flatMap((h, i): Emitter[] => h.rim ? [{
    ...base, ...timing, id: `rim_${phase}_${i}`, phase, size: h.s, rotation3d: h.tilt,
    colorOverLifetime: flat(RIM_C, 0.85),
    render: { mode: 'mesh', mesh: RIM, texture: 'disc', blend: 'additive', intensity: 1, cull: 'back', material: 'rim', order: 1 },
  }] : []);
  return [...body, ...rim];
}

/** Prewarm copy: born at the loop start with mixed ages, so the steady layers are already there. */
const pre = (e: Emitter, count: number, lifetime: Emitter['lifetime']): Emitter => ({
  ...e, id: `${e.id}_pre`, loop: false, rate: 0, bursts: [{ time: 0, count }], lifetime,
});

// Cold vapour: pale, thin, poured off the ice; sinks and creeps out along the ground.
const vapour: Emitter = {
  id: 'vapour', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, rate: 6, bursts: [],
  lifetime: [1.6, 2.2], speed: [0.05, 0.15], size: [0.55, 0.75], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, -0.7, 0], gravity: 0.3,
  collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
  noise: { strength: 0.1, frequency: 0.7, scrollSpeed: 0.25, octaves: 2 },
  colorOverLifetime: g([0, '#d4ecf4', 0], [0.2, '#c8e4ee', 0.07], [0.6, '#bcdae6', 0.05], [1, '#b0d2e2', 0]),
  sizeOverLifetime: [[0, 0.7], [0.5, 1.3], [1, 1.9]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
// Under it, a denser cold-blue tongue of falling air, stretched along its fall: the vapour's shape on a light ground.
const pour: Emitter = {
  ...vapour, id: 'pour', rate: 3, maxParticles: 10, size: [0.45, 0.6],
  colorOverLifetime: g([0, '#1a4058', 0], [0.15, '#1a4058', 0.34], [0.6, '#183a50', 0.2], [1, '#183a50', 0]),
  render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'pour', order: -2 },
};
// Glints running up the facets.
const glints: Emitter = {
  id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, rate: 3, bursts: [],
  lifetime: [0.25, 0.4], speed: 0, size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.28 }, space: 'local',
  velocity: [0, 1.1, 0], colorOverLifetime: g([0, I[4], 0], [0.3, I[4], 1], [0.7, I[3], 0.6], [1, I[2], 0]),
  render: { mode: 'stretched', stretch: 0.1, texture: 'spark', blend: 'additive', intensity: 1.6, order: 2 },
};
// Frost motes drifting in the cold air.
const motes: Emitter = {
  id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, rate: 3.5, bursts: [],
  lifetime: [1.6, 2.4], speed: [0.05, 0.15], size: [0.016, 0.026], shape: { type: 'sphere', radius: 0.5 }, space: 'world',
  velocity: [0, -0.1, 0], noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([0, '#e4f6fb', 0], [0.15, '#e4f6fb', 0.9], [0.75, I[3], 0.7], [1, I[3], 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 2 },
};
/** Outro copies of the steady layers: they keep emitting a little while the ice breaks. */
const out = (e: Emitter, rate: number): Emitter => ({ ...e, id: `${e.id}_out`, phase: 'outro', loop: false, rate });

const emitters: Emitter[] = [
  pour, pre(pour, 4, [0.5, 1.8]),
  vapour, pre(vapour, 8, [0.5, 2]),
  {
    // Proc: a puff of frost vapour as the cold hits.
    ...vapour, id: 'frost_puff', phase: 'proc', loop: false, rate: 0, bursts: [{ time: 0, count: 5 }], maxParticles: 6,
    lifetime: [0.9, 1.2], speed: [0.2, 0.4], velocity: [0, -0.2, 0], gravity: 0, collision: undefined, size: [0.7, 0.9],
    colorOverLifetime: g([0, '#e2f4fa', 0.22], [0.25, '#cfe8f2', 0.12], [1, '#b8d6e4', 0]),
  },
  {
    // Shatter: a last puff of vapour out of the breaking ice.
    ...vapour, id: 'break_puff', phase: 'outro', loop: false, rate: 0, bursts: [{ time: 0, count: 4 }], maxParticles: 6,
    lifetime: [0.5, 0.6], speed: [0.3, 0.5], velocity: [0, 0, 0], gravity: 0, collision: undefined, size: [0.7, 0.85],
    colorOverLifetime: g([0, '#e2f4fa', 0.12], [0.3, '#cfe8f2', 0.07], [1, '#b8d6e4', 0]),
  },
  ...shards('proc'),
  ...shards('loop'),
  {
    // Proc: a cold bloom over the growing ice, warped by noise (never a clean disc), the brightest moment.
    id: 'flash', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 0.9, rotation: [0, 360], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, '#ffffff', 1], [0.35, I[4], 0.7], [1, I[3], 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'frost_flash', order: 3 },
  },
  {
    // Proc: frost crackles over the body: a dense burst of short white-blue streaks running out along the surface.
    id: 'crackle', phase: 'proc', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 26 }, { time: 0.08, count: 16 }], maxParticles: 48,
    lifetime: [0.12, 0.26], speed: [1.2, 2.8], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.32 }, space: 'local',
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, I[3], 1], [1, I[2], 0]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2, order: 3 },
  },
  glints, pre(glints, 1, [0.1, 0.3]),
  motes, pre(motes, 7, [0.3, 2.2]), out(motes, 2),
  {
    // Shatter: angular ice chips thrown out of the cocoon, falling, bouncing once on the ground and dying.
    id: 'chips', phase: 'outro', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 34 }], maxParticles: 36,
    lifetime: [0.45, 0.6], speed: [1.4, 3.2], size: [0.1, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 },
    space: 'world', velocity: [0, 1.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([0, I[3], 1], [0.5, '#8ccfe6', 1], [0.85, '#5e9fbe', 0.9], [1, '#5e9fbe', 0]),
    render: { mode: 'billboard', texture: CHIP, blend: 'alpha', intensity: 1.1, order: 1 },
  },
  {
    // Shatter: heavier dark chips (the thick ice of the cocoon) that read on a light ground.
    id: 'chips_dark', phase: 'outro', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 22 }], maxParticles: 24,
    lifetime: [0.5, 0.6], speed: [1, 2.4], size: [0.12, 0.2], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 0.9, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([0, '#2f6a8c', 1], [0.85, '#24526e', 0.95], [1, '#24526e', 0]),
    render: { mode: 'billboard', texture: CHIP, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Shatter: fine ice dust, short glittering streaks.
    id: 'dust', phase: 'outro', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 30 }], maxParticles: 32,
    lifetime: [0.25, 0.5], speed: [1.5, 3.5], size: [0.014, 0.022], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0, 0.8, 0], gravity: 4,
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, I[3], 0.9], [1, I[2], 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.8, order: 3 },
  },
  {
    // Shatter: a short pale flash where the ice breaks, torn by noise.
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.15, speed: 0, size: 0.8, rotation: [0, 360], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: g([0, I[4], 0.8], [0.4, I[3], 0.45], [1, I[2], 0]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3, material: 'torn', order: 3 },
  },
];

export default defineEffect({
  id: 'status/freeze',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'proc', start: 0, end: 0.6 },
    { name: 'loop', start: GROW, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  materials: {
    // Thick ice: faces seen edge-on are denser than faces turned to the camera.
    ice: { nodes: [{ node: 'fresnel', power: 1.5, bias: 0.45 }] },
    // Rim: only the edge-on facets light up, a thin cold line along the ice edges.
    rim: { nodes: [{ node: 'fresnel', power: 3, bias: 0 }] },
    // Vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.04, 0.06] }, { node: 'soft', distance: 0.4 }] },
    // The pour: smooth and depth-faded, no warp, so it never breaks into spots.
    pour: { nodes: [{ node: 'soft', distance: 0.4 }] },
    // The freeze-in bloom: softly warped, no erosion.
    frost_flash: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.1, scroll: [0, 0.3] }] },
    // A flash torn by noise, so it never reads as a disc.
    torn: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.2, scroll: [0, 0.4] },
      { node: 'noise', scale: 1.1, scroll: [0, 0.3], octaves: 3, seed: 9 },
      { node: 'dissolve', from: 0.1, to: 0.6, edge: 0.25, edgeColor: '#9fdcf0' },
    ] },
  },
  emitters,
  lights: [
    { id: 'freeze', anchor: 'source', phase: 'proc', color: '#d4eef8', intensity: [[0, 1.6], [1, 0.5]], range: 2 },
    { id: 'cold', anchor: 'source', phase: 'loop', color: '#bfe2f0', intensity: [[0, 0.5], [1, 0.5]], range: 2 },
    { id: 'break', anchor: 'source', phase: 'outro', color: '#d4eef8', intensity: [[0, 1.2], [0.3, 0.4], [1, 0]], range: 2 },
  ],
});
