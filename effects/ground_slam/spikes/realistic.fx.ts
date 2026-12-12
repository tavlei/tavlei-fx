// ground_slam/spikes, realistic: the caster drives a fist into the ground and a cluster of stone spikes rams up out of
// it right at the caster. Anticipation: the ground bulges, a dark pressure patch spreads and grit hops on it. Impact:
// a white-hot flash stretched upward along the thrust (one or two frames), then the spikes punch up in two quick waves:
// three tall near-upright ones, a leaning ring around them and short stubs at their feet, each overshooting a little and
// settling, each breaking out of the ground from a stub to full height over two or three frames. The spikes are cone
// meshes with a code-drawn faceted rock strip (textures/procedural/rock_facets.png: lit top, shaded foot, cracks)
// mapped through one rock ramp per element: earth sandstone, fire basalt with a dull blackbody ember at fresh tips,
// lightning slate with charged blue-white crack lines, ice blue crystal. At the thrust the ground flares under the cluster (soft glows
// lying flat on the surface, the brightest frame). Rock chunks blast out
// and fall, bounce once and settle; a dust skirt rolls out along the ground and lingers. The element adds its own
// layer: fire glowing cracks, flame tongues and embers streaming off each spike, lightning jagged branching arcs
// crawling over the spikes with crackle sparks, ice frost vapour rolling off
// the spikes, earth a heavier dust and grit. Hold: the spikes stand. Then they crack and crumble: their surface is eaten
// by noise, chips break off and fall, and they sink back into the ground while the dust settles. Elevated rig view.
// Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import type { MaterialStack } from '../../../spec/src/material';

type El = 'earth' | 'fire' | 'lightning' | 'ice';
const ELS: El[] = ['earth', 'fire', 'lightning', 'ice'];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Rock look per element: a ramp over brightness. The strip is darker at the foot and lit toward the tip, and the
 * spike's grey over life scales both, so a fresh spike reads hot at the top end of the ramp and cools down it. */
// The ramp input is linear luma (texture value ^ 2.2 times the spike grey), so the keys crowd toward 0: settled lit
// faces land near 0.5, fresh tips near 0.85.
const ROCK: Record<El, Gradient> = {
  earth: g([0, '#1c140c', 1], [0.08, '#34261a', 1], [0.2, '#4e3c28', 1], [0.36, '#6a5438', 1], [0.54, '#8a704c', 1], [0.72, '#ae946a', 1], [0.88, '#d4c09a', 1], [1, '#f2e6c8', 1]),
  // fire: magma stone. The black crack lines glow dull orange (the bottom key), the shaded foot is charred basalt, and
  // the lit upper faces run up a desaturated blackbody: deep red-brown, dull orange, white-yellow at fresh tips
  fire: g([0, '#e8822e', 1], [0.006, '#7a3012', 1], [0.02, '#181210', 1], [0.34, '#32261f', 1], [0.52, '#5a3220', 1], [0.66, '#b4521c', 1], [0.8, '#f09a48', 1], [1, '#fff2d6', 1]),
  // lightning: dark slate whose black crack lines carry a charged blue-white glow (the bottom key)
  lightning: g([0, '#c8d6ff', 1], [0.006, '#5a6ad8', 1], [0.02, '#16161e', 1], [0.2, '#2c2e3e', 1], [0.4, '#4c5064', 1], [0.6, '#6e78a0', 1], [0.82, '#b4c4ff', 1], [1, '#f0f4ff', 1]),
  ice: g([0, '#0a1a2a', 1], [0.08, '#10324e', 1], [0.2, '#1a4c6e', 1], [0.36, '#2a6c94', 1], [0.54, '#4892b6', 1], [0.72, '#7cbcd8', 1], [0.88, '#bce6f4', 1], [1, '#f2fcff', 1]),
};
/** Element light and smoke: hot, light, mid; dust (light, dark). */
interface Pal { hot: string; light: string; mid: string; dust: [string, string]; mark: string }
const PAL: Record<El, Pal> = {
  earth: { hot: '#f7ecc8', light: '#dcc07a', mid: '#b0803c', dust: ['#7c6a54', '#5a4a3a'], mark: '#1c140c' },
  fire: { hot: '#fff2d8', light: '#f4c07e', mid: '#c87446', dust: ['#5c524c', '#3c3430'], mark: '#1e0e0a' },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', dust: ['#6e7284', '#505466'], mark: '#14122a' },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', dust: ['#7890a2', '#566e80'], mark: '#0c1e2e' },
};

/** Spike mesh: a six-sided cone along +Y from the ground, 1 m tall at size 1 (origin at the base). */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.1, radiusTop: 0, height: 1, segments: 6 };
/** Rock chunk: a squat four-sided lump. */
const CHUNK = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.15, height: 0.7, segments: 4 };
/** Faceted rock value (alpha 1): darker foot, lit upper part; the rock material maps its brightness onto the rock ramp. */
const ROCK_TEX = { file: 'textures/procedural/rock_facets.png' };
/** Soft ragged ground flash (tools/textures/procedural/ground_crack.py): broad lobes along +x, white + soft alpha. */
const FLASH = { file: 'textures/procedural/ground_flash_a.png' };
/** Generated fire burst atlas (8x8, kept white; its brightness picks the blackbody ramp of material 'burst'). */
const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' };
/** Fire burst brightness -> desaturated blackbody: soot, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([0, '#2e2620', 1], [0.15, '#4a3024', 1], [0.32, '#8a4a26', 1], [0.5, '#d08a48', 1], [0.68, '#f4cc88', 1], [0.85, '#fff4dc', 1]);
/** Edge colour of the crumbling (dissolve): fire cracks open on glowing orange, lightning on charged blue-white. */
const CRACK_EDGE: Record<El, string> = { earth: '#1a1410', fire: '#e8782a', lightning: '#b8c8ff', ice: '#1a2a38' };

type Layer = Emitter & { look: (p: Pal, el: El) => Gradient };
/** Spike alpha over life: hidden until the thrust, solid, then gone as it sinks (the dissolve eats it first). */
const spikeAlpha = (el: El, only: El) => (el === only ? g([0, '#ffffff', 1], [0.12, '#fafafa', 1], [0.32, '#ececec', 1], [0.9, '#e4e4e4', 1], [1, '#e4e4e4', 0]) : HIDDEN);
/** Break out of the ground at `t0` (share of life): a stub, rising over two or three frames (easing out), overshooting
 * a hair, settling, then sinking from `t1`. */
const thrust = (t0: number, t1: number): [number, number][] =>
  [[0, 0.1], [t0, 0.1], [t0 + 0.05, 0.3], [t0 + 0.13, 0.62], [t0 + 0.21, 0.9], [t0 + 0.28, 1.03], [t0 + 0.34, 1], [t1, 1], [1, 0.35]];

/** One set of spikes per element (each with its own rock material); the other elements' sets are fully transparent. */
const spikesFor = (el: El): Layer[] => [
  {
    // one cluster per element (one draw batch): three tall near-upright spikes first, then a leaning ring around them
    // a beat later, down to short stubs at the edge (the broken ground heaved up)
    id: `spikes_${el}`, look: (_p, e) => spikeAlpha(e, el), phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 20,
    bursts: [{ time: 0, count: 4 }, { time: 0.03, count: 7 }, { time: 0.06, count: 6 }], lifetime: [1.25, 1.5], size: [0.5, 1.9],
    rotation3d: [[-24, 24], [0, 360], [-24, 24]], shape: { type: 'sphere', radius: 0.9 }, space: 'world', colorOverLifetime: [], gravity: 200,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 }, sizeOverLifetime: thrust(0.01, 0.7),
    ...(el === 'fire' ? { subEmitters: [{ trigger: 'birth' as const, emitter: 'foot_embers' }] } : {}),
    render: { mode: 'mesh', mesh: SPIKE, texture: ROCK_TEX, blend: 'alpha', intensity: 1, material: `rock_${el}` },
  },
];

/** Lightning arcs: a fast particle shaken by high-frequency noise crawls up and across the spikes in its short life
 * and draws a ribbon of its whole path (a jagged arc). A thin white-blue core and a wide faint glow share one batch;
 * each core arc splits two forks at its root and spits crackle sparks where it ends. Emitted through impact and hold. */
const BOLT_CORE = g([0, '#ffffff', 1], [0.2, '#d0dcff', 1], [0.6, '#7c92f8', 0.95], [1, '#5a6ae0', 0]);
const BOLT_GLOW = g([0, '#a8bcff', 0.26], [0.6, '#7a8cf0', 0.18], [1, '#5a68d8', 0]);
const TRAIL = { lifetime: 1, width: [[0, 0.35], [0.5, 1], [1, 0.45]] as [number, number][], colorOverTrail: g([0, '#ffffff', 0.4], [0.3, '#ffffff', 1], [1, '#ffffff', 1]), minVertexDistance: 0.02 };
const lit = (grad: Gradient) => (_p: Pal, el: El) => (el === 'lightning' ? grad : HIDDEN);
const bolt = (id: string, phase: 'impact' | 'hold', rate: number, burst: number, width: number, glow: boolean): Layer => ({
  id, look: lit(glow ? BOLT_GLOW : BOLT_CORE), phase, anchor: 'target', loop: phase !== 'impact', rate,
  bursts: burst ? [{ time: 0.03, count: burst }] : [], maxParticles: 80, lifetime: [0.2, 0.3], speed: [1, 2.2], size: width,
  shape: { type: 'circle', radius: 0.55 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.8, 0],
  noise: { strength: 0.1, frequency: 36, scrollSpeed: 8, octaves: 3 }, trail: TRAIL,
  ...(glow ? {} : { subEmitters: [{ trigger: 'birth' as const, emitter: 'forks' }, { trigger: 'death' as const, emitter: 'crackle' }] }),
  // the core draws alpha-blended (like beam/ray's bolts) so the arcs also read on a light ground; the glow adds
  render: { mode: 'billboard', texture: 'soft_circle', blend: glow ? 'additive' : 'alpha', intensity: glow ? 1.2 : 2.4, order: 1 },
});
const BOLTS: Layer[] = [
  bolt('bolts_hit', 'impact', 55, 8, 0.065, false),
  bolt('bolts_hit_glow', 'impact', 24, 4, 0.14, true),
  bolt('bolts_hold', 'hold', 38, 0, 0.06, false),
  bolt('bolts_hold_glow', 'hold', 15, 0, 0.13, true),
  {
    // forks: two thinner, shorter jagged branches split off at each arc's root
    sub: true, id: 'forks', look: lit(BOLT_CORE), anchor: 'target', loop: false, rate: 0, maxParticles: 120,
    bursts: [{ time: 0.02, count: 2 }], lifetime: [0.1, 0.18], speed: [1.5, 3], size: 0.03, shape: { type: 'sphere', radius: 0.02 },
    space: 'world', colorOverLifetime: [], velocity: [0, 1.6, 0], noise: { strength: 0.07, frequency: 40, scrollSpeed: 8, octaves: 3 }, trail: TRAIL,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 2.2, order: 1 },
  },
];

const authored: Layer[] = [
  {
    // the scar under the cluster: dark, lumpy, stays to the end
    id: 'scar', look: (p) => g([0, p.mark, 0.6], [0.03, p.mark, 0.8], [0.45, p.mark, 0.45], [0.7, p.mark, 0.1], [1, p.mark, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 2.2, size: 2.4, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 0.015, 0], sizeOverLifetime: [[0, 0.7], [0.03, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'scar' },
  },
  {
    // the thrust: the ground flares at the contact point: three soft ragged flash lobes lying flat on the surface at
    // different angles and sizes, stretched along the ground (never a disc or a cloud), below white, 1-2 frames
    id: 'ground_flash', look: (p) => g([0, p.hot, 0.7], [0.3, p.light, 0.48], [0.65, p.mid, 0.16], [1, p.mid, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 3,
    bursts: [{ time: 0, count: 3 }], lifetime: [0.11, 0.16], size: [1.2, 2.0], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.02, 0],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.12]],
    render: { mode: 'horizontal', texture: FLASH, blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // anticipation: a dark pressure patch spreads as the ground bulges
    id: 'press', look: (p) => g([0, p.mark, 0], [0.6, p.mark, 0.4], [1, p.mark, 0.65]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.15, size: 1.5, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'scar' },
  },
  {
    // anticipation: grit hops on the bulging ground
    id: 'hop', look: () => g([0, '#6e5e50', 1], [0.85, '#5a4c40', 1], [1, '#5a4c40', 0]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.01, count: 5 }, { time: 0.07, count: 4 }], lifetime: [0.1, 0.14], speed: [0.3, 0.6], size: [0.03, 0.05],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.0, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  ...ELS.flatMap(spikesFor),
  {
    // dust skirt: shoved out along the ground by the spikes, rolling and slowing, lingering longest
    id: 'skirt', look: (p) => g([0, p.dust[0], 0.62], [0.1, p.dust[0], 0.58], [0.45, p.dust[1], 0.3], [1, p.dust[1], 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 36,
    bursts: [{ time: 0, count: 22 }, { time: 0.06, count: 12 }], lifetime: [1.1, 1.5], speed: [0.9, 1.6], size: [0.22, 0.34],
    shape: { type: 'circle', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.08, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // dust thrown up with the spikes, hanging between them and sinking
    id: 'plume', look: (p) => g([0, p.dust[0], 0], [0.08, p.dust[0], 0.55], [0.5, p.dust[1], 0.3], [1, p.dust[1], 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.01, count: 10 }, { time: 0.05, count: 8 }], lifetime: [0.9, 1.3], speed: [0.6, 1.2], size: [0.24, 0.36],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.3, 0], gravity: 0.9,
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // dark angular rock chips blasted out of the spike bases in two waves: arc, bounce once, settle
    id: 'chunks', look: () => g([0, '#806e5c', 1], [0.25, '#64554a', 1], [0.85, '#54473c', 1], [1, '#54473c', 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 17 }, { time: 0.04, count: 11 }], lifetime: [0.9, 1.3], speed: [1.2, 2.6], size: [0.07, 0.15],
    rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'cone', angle: 50, radius: 0.25 }, space: 'world', colorOverLifetime: [],
    velocity: [0, 1.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.35 },
    render: { mode: 'mesh', mesh: CHUNK, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // the crumble: chips break off the spikes as they crack and fall down their flanks
    id: 'crumble', look: () => g([0, '#6e5e50', 1], [0.85, '#54473c', 1], [1, '#54473c', 0]),
    phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    bursts: [{ time: 0.45, count: 7 }, { time: 0.6, count: 6 }, { time: 0.75, count: 4 }], lifetime: [0.45, 0.7], speed: [0.6, 1.4], size: [0.035, 0.06],
    shape: { type: 'cone', angle: 35, radius: 0.35 }, space: 'world', colorOverLifetime: [],
    velocity: [0, 1.5, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // the crumble dust: puffs off the spikes' flanks as they break, sinking
    id: 'crumble_dust', look: (p) => g([0, p.dust[0], 0], [0.15, p.dust[0], 0.34], [1, p.dust[1], 0]),
    phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.5, count: 7 }, { time: 0.7, count: 6 }], lifetime: [0.8, 1.1], speed: [0.2, 0.4], size: [0.16, 0.24],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', colorOverLifetime: [], velocity: [0, -0.35, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.4, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  ...([[0, 0.3, 0.55], [0.18, 0.22, 0.4], [-0.2, 0.18, 0.32]] as const).map(([vx, size, t], i): Layer => ({
    // the flash: white-hot, stretched up along the thrust, one or two frames (three uneven tongues, never a disc)
    id: `thrust_${i}`, look: (p) => g([0, '#ffffff', 1], [0.3, p.hot, 0.85], [0.7, p.light, 0.3], [1, p.mid, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.1 + i * 0.015, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [vx, 4.5 - i, 0],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.22 + t * 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  })),
  {
    // sparks off the breaking stone, in a few jets, falling and skipping
    id: 'sparks', look: (p) => g([0, '#ffffff', 1], [0.25, p.hot, 1], [0.65, p.light, 0.85], [1, p.mid, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    bursts: [{ time: 0, count: 14 }, { time: 0.04, count: 8 }], lifetime: [0.3, 0.6], speed: [2.5, 4.5], size: [0.016, 0.028],
    shape: { type: 'cone', angle: 40, radius: 0.2 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.5, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  },
  // ---- element layers ----
  {
    // fire: tongues of flame bursting up between the spike bases with the two waves (generated burst, blackbody ramp)
    id: 'flames', look: (_p, el) => (el === 'fire' ? g([0, '#ffffff', 0], [0.04, '#ffffff', 0.95], [0.6, '#ffffff', 0.85], [1, '#ffffff', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 6,
    bursts: [{ time: 0.05, count: 1 }, { time: 0.09, count: 2 }], lifetime: [0.8, 1.0], size: [0.7, 1.1], rotation: [-25, 25],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.5, 0], sizeOverLifetime: [[0, 0.45], [0.25, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
  },
  {
    // fire: embers streaming up off each spike as it breaks out (blackbody, drifting, flickering out)
    sub: true, id: 'foot_embers', look: (_p, el) => (el === 'fire' ? g([0, '#fff0d4', 0], [0.08, '#ffd89a', 1], [0.5, '#e08a3a', 0.9], [0.85, '#9a4418', 0.6], [1, '#5a3020', 0]) : HIDDEN),
    anchor: 'target', loop: false, rate: 0, maxParticles: 90, bursts: [{ time: 0, count: 5 }],
    lifetime: [0.5, 1.0], speed: [0.4, 1.0], size: [0.014, 0.024], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    colorOverLifetime: [], velocity: [0, 1.0, 0], gravity: -0.2, noise: { strength: 0.2, frequency: 2, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // fire embers and lightning crackle share one additive streak emitter: embers drift up, crackle is fast and short
    id: 'embers', look: (_p, el) => (el === 'fire' ? g([0, '#fff0d4', 0], [0.1, '#f6c88a', 1], [0.6, '#c8784a', 0.8], [1, '#5a3e30', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.05, count: 12 }, { time: 0.3, count: 8 }], lifetime: [0.9, 1.5], speed: [0.3, 0.7], size: [0.018, 0.03],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0.1, 1.0, 0], gravity: -0.3,
    noise: { strength: 0.7, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  ...BOLTS,
  {
    // lightning: crackle sparks spat where an arc ends (short, fast, falling)
    sub: true, id: 'crackle', look: (_p, el) => (el === 'lightning' ? g([0, '#ffffff', 1], [0.3, '#dce8ff', 1], [0.7, '#9ab4ff', 0.8], [1, '#6a7ce0', 0]) : HIDDEN),
    anchor: 'target', loop: false, rate: 0, maxParticles: 160, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.12, 0.25], speed: [1.5, 3.5], size: [0.012, 0.022], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    colorOverLifetime: [], gravity: 6, render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    // ice: frost vapour rolling down off the spikes and spreading low
    id: 'frost', look: (_p, el) => (el === 'ice' ? g([0, '#c8e4ee', 0], [0.15, '#a8c8d8', 0.36], [0.6, '#88a8ba', 0.2], [1, '#88a8ba', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.08, count: 5 }, { time: 0.3, count: 4 }], lifetime: [1.3, 1.8], speed: [0.3, 0.6], size: [0.4, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.05, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 }, sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // ice glints on the crystal faces; earth grit kicked high (alpha, so it reads on light ground)
    id: 'grit', look: (_p, el) => (el === 'earth' ? g([0, '#5a4632', 1], [0.7, '#3e3022', 1], [1, '#2a1c10', 0])
      : el === 'ice' ? g([0, '#eaf8fc', 0.95], [0.6, '#9ad4ea', 0.85], [1, '#5ec4e6', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0, count: 12 }, { time: 0.05, count: 6 }], lifetime: [0.5, 0.8], speed: [2.5, 4.0], size: [0.025, 0.045],
    shape: { type: 'cone', angle: 30, radius: 0.3 }, space: 'world', colorOverLifetime: [], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'haze', look: () => g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [0.6, '#ffffff', 0.45], [1, '#ffffff', 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.02, count: 1 }],
    lifetime: 0.8, size: 1.8, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 0.5, 0], sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

// Carry the final burst into its owning phase, including crumble exactly at the boundary.
const layers = authored.flatMap((layer): Layer[] => {
  const crumble = layer.id === 'crumble';
  if (!crumble && layer.id !== 'embers' && layer.id !== 'frost') return [layer];
  const bursts = layer.bursts!;
  const last = bursts[bursts.length - 1]!;
  return [
    { ...layer, bursts: bursts.slice(0, -1) },
    { ...layer, id: layer.id + '_late', phase: crumble ? 'dissipation' : 'hold',
      bursts: [{ ...last, time: +(last.time - (crumble ? 0.75 : 0.23)).toFixed(3) }] },
  ];
});

const gradientsFor = (el: El): Record<string, Gradient> => Object.fromEntries(layers.map((l) => [l.id, l.look(PAL[el], el)]));
const emitters: Emitter[] = layers.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('earth')[e.id]! }));

/** Rock: noise picks the ramp (crevices to faces to veins); the surface cracks and is eaten late in life. */
const rock = (el: El): MaterialStack => ({
  nodes: [
    { node: 'distortion', strength: 0.16, scale: 2.5, scroll: [0, 0] },
    { node: 'noise', scale: 2.2, scroll: [0, 0], octaves: 3, seed: 13 },
    { node: 'ramp', input: 'luma', gradient: ROCK[el] },
    { node: 'dissolve', from: 0, to: 0.42, edge: 0.04, edgeColor: CRACK_EDGE[el] },
  ],
});

export default defineEffect({
  id: 'ground_slam/spikes',
  style: 'realistic',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.22 },
    { name: 'impact', start: 0.22, end: 0.45 },
    { name: 'hold', start: 0.45, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 2.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    ...Object.fromEntries(ELS.map((el) => [`rock_${el}`, rock(el)])),
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    scar: {
      nodes: [
        { node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] },
        { node: 'soft', distance: 0.1 },
      ],
    },
    dust: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
        { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
        { node: 'dissolve', from: 0, to: 0.22, edge: 0.45, edgeColor: '#4a4038' },
        { node: 'soft', distance: 0.4 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'thrust', anchor: 'target', phase: 'impact', color: 'element', range: 3, intensity: [[0, 3.5], [0.25, 1.5], [1, 0.4]] }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.14, frequency: 22, seconds: 0.3 }], hitstop: { seconds: 0.07 } },
});
