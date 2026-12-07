// explosion/airburst, realistic (damage; fire and physical): a shell bursts in mid-air about 1.7 m above the target.
// Anticipation: a faint hot tracer darts up and stops. Peak: a ragged white-hot flash (a few noise-broken lobes, two
// frames), then a turbulent blackbody fireball (generated burst atlas textures/flipbooks/k6lite/fire_burst_r6_s801.png
// kept white, its brightness mapped to a desaturated blackbody ramp) with two smaller lobes thrown off it. The smoke
// mass (k6lite/smoke_puff_r6_s802, kept white, luma mapped to a grey-brown ramp) boils out of the fireball, spreads
// outward unevenly and is sheared downwind; it hangs for seconds. Hot fragments and angular casing chips are flung out
// in uneven jets and rain down under gravity, a few dragging thin smoke trails, and skip on the ground; slow embers
// drift in the smoke. No ground decal, no ring. Physical swaps the fireball for a flak burst: a one-frame white flash,
// a dark grey-tan flak cloud, cold metal sparks and dark steel chips. Numbers are art, tuned by eye on the renders;
// none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'physical', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
/** Atlas layers keep a white tint (the atlas carries no colour); value and hue come from the material's luma ramp. */
const white = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, color: '#ffffff' }));
/** A luma ramp scaled darker by f (0..1), so a smoke atlas reads as darker soot without tinting the atlas. */
const dim = (gr: Gradient, f: number): Gradient =>
  gr.map((k) => ({ ...k, color: '#' + [1, 3, 5].map((i) => Math.round(parseInt(k.color.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('') }));

const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Burst brightness -> desaturated blackbody: soot, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([[0, '#2e2620', 1], [0.15, '#4a3024', 1], [0.32, '#8a4a26', 1], [0.5, '#d08a48', 1], [0.68, '#f4cc88', 1], [0.85, '#fff4dc', 1]]);
/** Smoke atlas brightness -> grey-brown smoke: dark soot in the folds, lighter lit curls. */
const SMOKE_RAMP: Gradient = g([[0, '#1e1a18', 1], [0.35, '#3a3430', 1], [0.6, '#5c5550', 1], [0.85, '#8a837c', 1], [1, '#a29a92', 1]]);

/** Burst height and the shell's flight: it darts up and fires the burst where it dies. */
const H = 1.7;
const FLIGHT = 0.36;
const SHELL_V = carry([0, H, 0], FLIGHT);

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  return {
    tracer: g([[0, p[3], 0], [0.15, p[4], 0.9], [1, p[4], 1]]),
    core: g([[0, '#ffffff', 1], [0.3, p[4], 0.9], [0.65, p[3], 0.5], [1, p[2], 0]]),
    flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.85], [1, p[3], 0]]),
    // Fire: burst atlas kept white (white tint); the atlas's own luma walks it down the blackbody ramp as it ages.
    fireball: only(fire, white(g([[0, '#ffffff', 0], [0.04, '#ffffff', 1], [0.4, '#f0f0f0', 0.95], [0.75, '#c8c8c8', 0.7], [1, '#a0a0a0', 0]]))),
    lobes: only(fire, white(g([[0, '#ffffff', 0], [0.06, '#ffffff', 0.95], [0.5, '#e0e0e0', 0.8], [1, '#a0a0a0', 0]]))),
    // Physical: a dark grey-tan flak cloud punched open by the flash.
    flak: only(!fire, white(g([[0, '#ffffff', 0], [0.04, '#d8d0c4', 1], [0.3, '#b8b0a4', 0.95], [0.7, '#a8a098', 0.6], [1, '#a8a098', 0]]))),
    // Smoke: white tint; its luma picks the dimmed SMOKE_RAMP. Fades smoothly.
    smoke: fire
      ? white(g([[0, '#9a9a9a', 0], [0.1, '#9a9a9a', 0.85], [0.45, '#a8a8a8', 0.7], [0.8, '#b4b4b4', 0.32], [1, '#b8b8b8', 0]]))
      : white(g([[0, '#a8a8a8', 0], [0.08, '#a8a8a8', 0.85], [0.45, '#b4b4b4', 0.7], [0.8, '#bcbcbc', 0.32], [1, '#c0c0c0', 0]])),
    sparks: fire
      ? g([[0, '#ffffff', 1], [0.12, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.45, '#f2b060', 1], [0.85, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
    // Fragments: hot when flung (fire), cooling to dark casing; steel grey for flak.
    fragments: fire
      ? g([[0, p[4], 0], [0.08, p[3], 1], [0.2, p[2], 1], [0.45, '#7a4028', 1], [0.85, '#3e302a', 1], [1, '#3e302a', 0]])
      : g([[0, '#d8d4cc', 0], [0.08, '#b8b2aa', 1], [0.2, '#7a7470', 1], [0.85, '#4a4644', 1], [1, '#4a4644', 0]]),
    smokers: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1], [1, '#5a2a18', 0]])
      : g([[0, '#e8e0d4', 1], [0.2, '#8a8078', 1], [1, '#4a4644', 0]]),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    haze: g([[0, '#ffffff', 0], [0.2, '#ffffff', 1], [1, '#ffffff', 0]]),
  };
};

const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), physical: look(RAMPS.physical, 'physical') };
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Uneven jets of hot streaks flung from the burst and raining down, skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});

const SPARK_IDS = ['sparks', 'sparks_b', 'sparks_c', 'sparks_d'];

// Draw order: smoke and soot behind (-1), the fireball and flak (0), flash, sparks, fragments and embers on top.
const emitters: Emitter[] = [
  {
    // Smoke mass: boils out of the fireball and spreads outward unevenly, sheared downwind (+x), hanging for seconds.
    id: 'smoke', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [2.7, 3.1], speed: [0.1, 0.4], size: [0.85, 1.15], bursts: [{ time: 0, count: 10 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0.3, 0.06, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.55]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // A second, lower, slower lobe of smoke drooping the other way, so the mass is lopsided, not a ring.
    id: 'smoke_b', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [2.4, 2.9], speed: [0.05, 0.25], size: [0.7, 0.95], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [-0.25, -0.1, 0.1], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Fire: the main fireball (every frame of the burst atlas once): blooms, cools and rolls into soot.
    id: 'fireball', sub: true, anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.15, size: 1.5, rotation: [75, 105], shape: { type: 'point' }, space: 'world', velocity: [0.15, 0.2, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 1.25]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst' },
  },
  {
    // Fire: smaller lobes thrown off the fireball, so the mass is lumpy, not one ball.
    id: 'lobes', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.8, 1.0], speed: [0.5, 0.9], size: [0.75, 1.0], rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 },
    space: 'world', velocity: [0.2, 0.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst' },
  },
  {
    // Physical: the flak cloud, a dense grey-tan puff punched out by the shell.
    id: 'flak', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [1.4, 1.7], speed: [0.3, 0.6], size: [1.1, 1.4], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [0.2, 0.05, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.12, 0.9], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'flak' },
  },
  {
    // Heat haze: one large subtle quad over the fireball.
    id: 'haze', sub: true, anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 1.2, size: 2.2, shape: { type: 'point' }, space: 'world', velocity: [0.1, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Hot core: the white-yellow heart of the burst, over the fireball, dying first.
    id: 'core', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.3, 0.4], speed: [0.1, 0.3], size: [0.7, 0.9], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5, material: 'cloud', order: 1 },
  },
  {
    // Flash: a few noise-broken white-hot lobes for two frames, not a disc.
    id: 'flash', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.09, 0.13], speed: [0.2, 0.6], size: [0.9, 1.35], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'cloud', order: 1 },
  },
  // Sparks: uneven jets, mostly thrown out and down (the shell was moving up), raining and skipping.
  jet('sparks', 22, [1.6, -0.6, 0.4], [1.5, 3.5], [0.6, 1.0], [0.026, 0.04]),
  jet('sparks_b', 16, [-2.0, 0.3, -0.3], [1.2, 3.0], [0.55, 0.95], [0.024, 0.036]),
  jet('sparks_c', 12, [0.3, -2.2, 0.8], [0.8, 2.2], [0.45, 0.8], [0.022, 0.034]),
  jet('sparks_d', 10, [-0.4, 1.8, 0.2], [1.0, 2.5], [0.6, 1.0], [0.022, 0.032]),
  {
    // Fragments: angular casing chips (one random chip each) flung out, falling under gravity, bouncing once.
    id: 'fragments', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0, count: 16 }],
    lifetime: [1.1, 1.5], speed: [1.5, 3.2], size: [0.07, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [0.3, 0.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: [], textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Smokers: a few bigger burning pieces that fall trailing a thin smoke line.
    id: 'smokers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    lifetime: [1.0, 1.3], speed: [1.8, 2.8], size: [0.05, 0.07], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.2, 1.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 },
    colorOverLifetime: [],
    trail: { lifetime: 0.45, width: [[0, 0.3], [0.5, 1], [1, 1.6]], colorOverTrail: g([[0, '#5e5650', 0], [0.4, '#5e5650', 0.45], [1, '#6a625c', 0.8]]), minVertexDistance: 0.03 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Embers: slow glowing flecks drifting in the smoke after the fire.
    id: 'embers', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 16, bursts: [{ time: 0, count: 14 }],
    lifetime: [1.2, 1.8], speed: [0.3, 0.9], size: [0.022, 0.034], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    velocity: [0.3, 0.2, 0], gravity: 0.6, noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
];

const SUBS = emitters.filter((e) => e.sub).map((e) => ({ trigger: 'death' as const, emitter: e.id }));

const tracer: Emitter = {
  // Anticipation: a faint hot tracer darting up; its death fires the burst.
  id: 'tracer', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  lifetime: FLIGHT, size: 0.06, shape: { type: 'point' }, space: 'world', velocity: SHELL_V, colorOverLifetime: [],
  subEmitters: SUBS,
  render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
};

const ALL = [tracer, ...emitters];
const withJets = (l: Record<string, Gradient>) => ({ ...l, smoke_b: l.smoke!, ...Object.fromEntries(SPARK_IDS.map((id) => [id, l.sparks!])) });
const GRADS = { fire: withJets(ELEMENTS.fire), physical: withJets(ELEMENTS.physical) };

export default defineEffect({
  id: 'explosion/airburst',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 3.6,
  seed: 2,
  phases: [
    { name: 'anticipation', start: 0, end: FLIGHT },
    { name: 'impact', start: FLIGHT, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.3 },
    { name: 'linger', start: 1.3, end: 2.5 },
    { name: 'dissipation', start: 2.5, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(GRADS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.4 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.07, scale: 1.4, scroll: [0, 0.2] }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: dim(SMOKE_RAMP, 0.7) }, { node: 'soft', distance: 0.5 }] },
    flak: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: dim(g([[0, '#221e1a', 1], [0.4, '#4a423a', 1], [0.75, '#7a6e60', 1], [1, '#a89882', 1]]), 0.82) }, { node: 'soft', distance: 0.4 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: ALL.map((e) => ({ ...e, colorOverLifetime: GRADS.fire[e.id]! })),
  lights: [{ id: 'burst', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 6], [0.4, 3], [1, 0.5]], range: 6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.2 }] },
});
