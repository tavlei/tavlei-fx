// aoe/spikes, realistic: a field of spikes erupts across a target area, not at the caster. Telegraph: the ground over
// the whole circle darkens in an uneven patch whose edge is the real radius, and thin glowing fissures run across it.
// Impact: a soft ragged flash anchored at the centre runs out along the ground (stretched over the surface, below
// white, one or two frames, the brightest frame), then spikes break up out of the ground all over the area in four staggered waves, each growing from a stub
// to full height over two or three frames and kicking its own grit chips and a low dust wisp at its foot, so the
// eruption ripples unevenly across the field instead of one blast. The spikes are cone meshes with a code-drawn
// faceted rock strip (textures/procedural/rock_facets.png, lit top, shaded foot, cracks) mapped through the element's
// ramp, hot when fresh and cooling;
// fire glowing magma stone, lightning dark crystal, ice blue crystal, nature thorn, poison sickly bone-green. A low dust
// haze hangs over the field and lingers. The element adds its own layer: fire glowing cracks, flame tongues (generated
// burst atlas, blackbody ramp), embers streaming off each spike and heat shimmer; lightning charged crack lines and jagged
// branching arcs crawling over the spikes with crackle sparks; ice frost mist, nature torn leaves, poison a creeping gas. Hold: the field stands. Then the
// spikes crack and sink back into the ground one by one; the scorched patch stays to the end. Elevated rig view.
// Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'lightning' | 'ice' | 'nature' | 'poison';
const ELS: El[] = ['fire', 'lightning', 'ice', 'nature', 'poison'];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN: Gradient = g([0, '#ffffff', 0], [1, '#ffffff', 0]);

/** Area radius (m): the patch and the field reach it. */
const R = 1.4;

/** Per element (taxonomy/element.yaml ramps): hot, light, mid; dust (light, dark), patch. */
interface Pal { hot: string; light: string; mid: string; low: string; dust: [string, string]; patch: string }
const PAL: Record<El, Pal> = {
  fire: { hot: '#fff2d8', light: '#f4c07e', mid: '#c87446', low: '#6a3a26', dust: ['#5e5450', '#3e3634'], patch: '#1e0e0a' },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dust: ['#6c7084', '#4e5266'], patch: '#14122a' },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dust: ['#7890a2', '#566e80'], patch: '#0c1e2e' },
  nature: { hot: '#f0ffd8', light: '#b4e68a', mid: '#5ab83a', low: '#2a6a22', dust: ['#6e6a52', '#4e4a38'], patch: '#16200e' },
  poison: { hot: '#fafde0', light: '#d2f060', mid: '#8cd41f', low: '#3f7a14', dust: ['#646c4c', '#464e34'], patch: '#141c0a' },
};

/** Spike mesh: a five-sided cone along +Y, 1 m tall at size 1, origin at the base. */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.12, radiusTop: 0, height: 1, segments: 5 };
/** Faceted rock value (alpha 1): darker foot, lit upper part; the stone material maps its brightness onto the element ramp. */
const ROCK_TEX = { file: 'textures/procedural/rock_facets.png' };
/** Torn leaf sprite (tools/textures/procedural/leaf_torn.py): value + alpha, the hue comes from the particle colour. */
const LEAF = { file: 'textures/procedural/leaf_torn.png' };
/** Soft ragged ground flash (tools/textures/procedural/ground_crack.py): broad lobes along +x, white + soft alpha. */
const FLASH = { file: 'textures/procedural/ground_flash_a.png' };
/** Generated fire burst atlas (8x8, kept white; its brightness picks the blackbody ramp of material 'burst'). */
const BURST = { file: 'textures/flipbooks/k6lite/fire_burst_r6_s801.png' };
/** Grit chip: a squat four-sided lump. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.12, height: 0.6, segments: 4 };

/** The four eruption waves (seconds into the impact) and their spike counts. */
const WAVES = [{ time: 0, count: 6 }, { time: 0.06, count: 7 }, { time: 0.12, count: 8 }, { time: 0.19, count: 6 }];

type Layer = Emitter & { look: (p: Pal, el: El) => Gradient };
const only = (el: El, want: El, grad: Gradient) => (el === want ? grad : HIDDEN);

/** Spike grey over life: the strip's brightness times this picks the stone ramp (fresh, settled, sinking). */
const SPIKE_GREY = g([0, '#ffffff', 1], [0.15, '#fafafa', 1], [0.38, '#ececec', 1], [0.9, '#e4e4e4', 1], [1, '#e4e4e4', 0]);

/** One field per element (each with its own stone material and foot bursts); the other elements' fields are fully
 * transparent, so only the shown element's spikes and their foot bursts are seen. */
const fieldFor = (el: El): Layer[] => [
  {
    // the field: spikes ram up across the area in four staggered waves, stand, then crack and sink one by one
    id: `spikes_${el}`, look: (_p, e) => only(e, el, SPIKE_GREY),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 30,
    bursts: WAVES, lifetime: [1.0, 1.45], size: [0.5, 1.05], rotation3d: [[-18, 18], [0, 360], [-18, 18]],
    shape: { type: 'circle', radius: R }, space: 'world', colorOverLifetime: [],
    ...(el === 'fire' ? { subEmitters: [{ trigger: 'birth' as const, emitter: 'foot_embers' }] } : {}),
    // break out of the ground: a stub, then rising over two or three frames (easing out), standing, then sinking
    sizeOverLifetime: [[0, 0.18], [0.03, 0.32], [0.12, 0.58], [0.22, 0.86], [0.32, 1], [0.7, 1], [1, 0.3]],
    render: { mode: 'mesh', mesh: SPIKE, texture: ROCK_TEX, blend: 'alpha', intensity: 1, material: `stone_${el}` },
  },
];

/** Stone per element, a ramp over brightness: the foot of the strip lands low (dark), the lit upper part high. A fresh
 * spike's tip reaches the hot top of the ramp and cools down it as the grey drops: fire dark obsidian with an ember
 * tip, lightning dark crystal, ice blue crystal, nature bark with green thorn tips, poison bone-green. */
// The ramp input is linear luma (texture value ^ 2.2 times the spike grey), so the keys crowd toward 0: settled lit
// faces land near 0.5, fresh tips near 0.85.
const STONE: Record<El, Gradient> = {
  // fire: magma stone. The black crack lines glow dull orange (the bottom key), the shaded foot is charred basalt, and
  // the lit upper faces run up a desaturated blackbody: deep red-brown, dull orange, white-yellow at fresh tips
  fire: g([0, '#e8822e', 1], [0.006, '#7a3012', 1], [0.02, '#181210', 1], [0.34, '#32261f', 1], [0.52, '#5a3220', 1], [0.66, '#b4521c', 1], [0.8, '#f09a48', 1], [1, '#fff2d6', 1]),
  // lightning: dark slate crystal whose black crack lines carry a charged blue-white glow (the bottom key)
  lightning: g([0, '#c8d6ff', 1], [0.006, '#5a6ad8', 1], [0.02, '#16162a', 1], [0.2, '#2a3050', 1], [0.4, '#465072', 1], [0.6, '#6e7cb0', 1], [0.82, '#b4c4ff', 1], [1, '#f0f4ff', 1]),
  ice: g([0, '#0a1a2a', 1], [0.08, '#10324e', 1], [0.2, '#1a4c6e', 1], [0.36, '#2a6c94', 1], [0.54, '#4892b6', 1], [0.72, '#7cbcd8', 1], [0.88, '#bce6f4', 1], [1, '#f2fcff', 1]),
  nature: g([0, '#16100a', 1], [0.06, '#2a2014', 1], [0.16, '#3e3420', 1], [0.3, '#52502a', 1], [0.48, '#5e7232', 1], [0.66, '#7c9a42', 1], [0.84, '#a8c86c', 1], [1, '#dcf0b0', 1]),
  poison: g([0, '#12180a', 1], [0.08, '#1e2810', 1], [0.2, '#2e3a1a', 1], [0.36, '#445226', 1], [0.54, '#606e36', 1], [0.66, '#8a9c4c', 1], [0.84, '#bccc78', 1], [1, '#eef4c4', 1]),
};

/** Lightning arcs: a fast particle shaken by high-frequency noise crawls up and across the spikes in its short life
 * and draws a ribbon of its whole path (a jagged arc); a thin white-blue core and a wide faint glow share one batch.
 * Each core arc spits crackle sparks where it ends. Emitted through impact and hold, thinning as the spikes sink. */
const BOLT_CORE = g([0, '#ffffff', 1], [0.2, '#d0dcff', 1], [0.6, '#7c92f8', 0.95], [1, '#5a6ae0', 0]);
const BOLT_GLOW = g([0, '#a8bcff', 0.26], [0.6, '#7a8cf0', 0.18], [1, '#5a68d8', 0]);
const TRAIL = { lifetime: 1, width: [[0, 0.35], [0.5, 1], [1, 0.45]] as [number, number][], colorOverTrail: g([0, '#ffffff', 0.4], [0.3, '#ffffff', 1], [1, '#ffffff', 1]), minVertexDistance: 0.02 };
const bolt = (id: string, phase: 'impact' | 'hold', rate: number, burst: number, width: number, glow: boolean): Layer => ({
  id, look: (_p, el) => only(el, 'lightning', glow ? BOLT_GLOW : BOLT_CORE), phase, anchor: 'target', loop: phase !== 'impact', rate,
  bursts: burst ? [{ time: 0.02, count: burst }] : [], maxParticles: 80, lifetime: [0.2, 0.3], speed: [1.5, 3], size: width,
  shape: { type: 'circle', radius: R * 0.85 }, space: 'world', colorOverLifetime: [], velocity: [0, 2.4, 0],
  noise: { strength: 0.1, frequency: 36, scrollSpeed: 8, octaves: 3 }, trail: TRAIL,
  ...(glow ? {} : { subEmitters: [{ trigger: 'birth' as const, emitter: 'forks' }, { trigger: 'death' as const, emitter: 'crackle' }] }),
  // the core draws alpha-blended (like beam/ray's bolts) so the arcs also read on a light ground; the glow adds
  render: { mode: 'billboard', texture: 'soft_circle', blend: glow ? 'additive' : 'alpha', intensity: glow ? 1.2 : 2.4, order: 1 },
});
/** Forks: two thinner, shorter jagged branches split off at each arc's root. */
const FORKS: Layer = {
  sub: true, id: 'forks', look: (_p, el) => only(el, 'lightning', BOLT_CORE), anchor: 'target', loop: false, rate: 0, maxParticles: 120,
  bursts: [{ time: 0.02, count: 2 }], lifetime: [0.1, 0.18], speed: [1.5, 3], size: 0.03, shape: { type: 'sphere', radius: 0.02 },
  space: 'world', colorOverLifetime: [], velocity: [0, 1.2, 0], noise: { strength: 0.07, frequency: 40, scrollSpeed: 8, octaves: 3 }, trail: TRAIL,
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 2.2, order: 1 },
};
const BOLTS: Layer[] = [
  bolt('bolts_hit', 'impact', 70, 10, 0.065, false),
  bolt('bolts_hit_glow', 'impact', 30, 5, 0.14, true),
  bolt('bolts_hold', 'hold', 45, 0, 0.06, false),
  bolt('bolts_hold_glow', 'hold', 18, 0, 0.13, true),
  FORKS,
];

/** Edge colour of the crumbling (dissolve) per element: fire cracks open on glowing orange, lightning on a charged
 * blue-white, the rest on dark grit. */
const CRACK_EDGE: Record<El, string> = { fire: '#e8782a', lightning: '#b8c8ff', ice: '#1a2a38', nature: '#1a1410', poison: '#1a1c10' };
/** Fire burst brightness -> desaturated blackbody: soot, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([0, '#2e2620', 1], [0.15, '#4a3024', 1], [0.32, '#8a4a26', 1], [0.5, '#d08a48', 1], [0.68, '#f4cc88', 1], [0.85, '#fff4dc', 1]);

const layers: Layer[] = [
  {
    // telegraph: the ground over the whole area darkens in an uneven patch; it stays scorched to the end
    id: 'patch', look: (p) => g([0, p.patch, 0], [0.12, p.patch, 0.45], [0.2, p.patch, 0.62], [0.5, p.patch, 0.45], [0.75, p.patch, 0.12], [1, p.patch, 0]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 2.5, size: 2 * R * 1.12, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [0, 0.01, 0], sizeOverLifetime: [[0, 0.55], [0.1, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'patch' },
  },
  {
    // telegraph: thin glowing fissures run across the ground (short streaks crawling along the surface, dim)
    id: 'seep', look: (p) => g([0, p.light, 0], [0.25, p.mid, 0.7], [0.7, p.low, 0.4], [1, p.low, 0]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    bursts: [{ time: 0.02, count: 12 }, { time: 0.1, count: 12 }, { time: 0.18, count: 12 }], lifetime: [0.16, 0.26], speed: [0.8, 1.5],
    size: [0.02, 0.03], shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.01, 0],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'additive', intensity: 1.1 },
  },
  {
    // impact: the ground flares at the contact point: three soft ragged flash lobes lying flat on the surface at
    // different angles and sizes, anchored at the centre and stretched along the ground (never a disc or a cloud),
    // below white, gone in one or two frames
    id: 'ground_flash', look: (p) => g([0, p.hot, 0.72], [0.3, p.light, 0.5], [0.65, p.mid, 0.16], [1, p.mid, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 3,
    bursts: [{ time: 0, count: 3 }], lifetime: [0.12, 0.17], size: [1.8, 3.0], rotation: [0, 360],
    shape: { type: 'circle', radius: R * 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.02, 0],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.12]],
    render: { mode: 'horizontal', texture: FLASH, blend: 'additive', intensity: 1.7, order: 1 },
  },
  {
    // fire: embers streaming up off each spike as it breaks out (blackbody, drifting, flickering out)
    sub: true, id: 'foot_embers', look: (_p, el) => only(el, 'fire', g([0, '#fff0d4', 0], [0.08, '#ffd89a', 1], [0.5, '#e08a3a', 0.9], [0.85, '#9a4418', 0.6], [1, '#5a3020', 0])),
    anchor: 'target', loop: false, rate: 0, maxParticles: 120, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.5, 1.0], speed: [0.4, 1.0], size: [0.014, 0.024], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: [], velocity: [0, 0.9, 0], gravity: -0.2, noise: { strength: 0.2, frequency: 2, scrollSpeed: 0.8, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // fire: tongues of flame licking up between the spikes as each wave breaks (generated burst, blackbody ramp)
    id: 'flames', look: (_p, el) => only(el, 'fire', g([0, '#ffffff', 0], [0.04, '#ffffff', 0.95], [0.6, '#ffffff', 0.85], [1, '#ffffff', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 10,
    bursts: [{ time: 0.01, count: 2 }, { time: 0.09, count: 2 }, { time: 0.17, count: 2 }],
    lifetime: [0.8, 1.05], size: [0.7, 1.0], rotation: [-25, 25], shape: { type: 'circle', radius: R * 0.6 }, space: 'world',
    colorOverLifetime: [], velocity: [0, 0.45, 0], sizeOverLifetime: [[0, 0.45], [0.25, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
  },
  {
    // the eruption throws dark angular grit chips off the field with each wave: arcing, bouncing once, settling
    id: 'grit', look: (p) => g([0, p.dust[0], 1], [0.3, '#5e5046', 1], [0.85, '#54473c', 1], [1, '#54473c', 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 7 }, { time: 0.06, count: 7 }, { time: 0.12, count: 8 }, { time: 0.19, count: 6 }],
    lifetime: [0.55, 0.8], speed: [1.0, 2.2], size: [0.04, 0.08], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 1.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.5 },
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // impact: hot cracks of light shooting out along the ground from the flash (thin, varied, short-lived)
    id: 'flash_rays', look: (p) => g([0, p.hot, 0.9], [0.35, p.light, 0.7], [1, p.mid, 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    bursts: [{ time: 0, count: 5 }], lifetime: [0.07, 0.12], speed: [2.5, 7], size: [0.016, 0.03],
    shape: { type: 'circle', radius: R * 0.35 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.02, 0],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // impact: dark grit and dust kicked up off the whole field as it breaks (alpha, reads on light ground too)
    id: 'kick', look: (p) => g([0, p.dust[1], 0.6], [0.08, p.dust[1], 0.55], [0.4, p.dust[0], 0.28], [1, p.dust[0], 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 16 }, { time: 0.1, count: 12 }], lifetime: [0.6, 0.9], speed: [0.5, 0.9], size: [0.18, 0.28],
    shape: { type: 'circle', radius: R * 0.95 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.35, 0],
    sizeOverLifetime: [[0, 0.9], [0.3, 1.1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  ...ELS.flatMap(fieldFor),
  {
    // dust haze hanging low over the field, outliving the spikes
    id: 'haze_dust', look: (p) => g([0, p.dust[1], 0], [0.15, p.dust[1], 0.22], [0.55, p.dust[1], 0.12], [1, p.dust[1], 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.06, count: 10 }, { time: 0.16, count: 10 }], lifetime: [1.2, 1.6], speed: [0.15, 0.3], size: [0.3, 0.45],
    shape: { type: 'circle', radius: R * 0.8 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.12, 0],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.35]],
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  // ---- element layers ----
  {
    // fire embers and lightning arcs and nature spores share one additive streak look; physics follow the fire embers
    id: 'embers', look: (_p, el) => only(el, 'fire', g([0, '#fff0d4', 0], [0.1, '#f6c88a', 1], [0.6, '#c8784a', 0.8], [1, '#5a3e30', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0.05, count: 12 }, { time: 0.2, count: 10 }, { time: 0.45, count: 6 }], lifetime: [0.7, 1.1], speed: [0.2, 0.5], size: [0.016, 0.028],
    shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0.05, 1.0, 0], gravity: -0.3,
    noise: { strength: 0.7, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  ...BOLTS,
  {
    // lightning: crackle sparks spat where a bolt ends (short, fast, falling)
    sub: true, id: 'crackle', look: (_p, el) => only(el, 'lightning', g([0, '#ffffff', 1], [0.3, '#dce8ff', 1], [0.7, '#9ab4ff', 0.8], [1, '#6a7ce0', 0])),
    anchor: 'target', loop: false, rate: 0, maxParticles: 160, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.12, 0.25], speed: [1.5, 3.5], size: [0.012, 0.022], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    colorOverLifetime: [], gravity: 6, render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    // nature: spores drifting up off the field; poison: none (its gas carries it)
    id: 'spores', look: (_p, el) => only(el, 'nature', g([0, '#f0ffd8', 0], [0.2, '#d8f4a8', 0.9], [0.7, '#b4e68a', 0.6], [1, '#5ab83a', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.1, count: 12 }, { time: 0.35, count: 8 }], lifetime: [1.0, 1.6], speed: [0.05, 0.2], size: [0.02, 0.035],
    shape: { type: 'circle', radius: R * 0.85 }, space: 'world', colorOverLifetime: [], velocity: [0.05, 0.5, 0],
    noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // nature: leaves torn loose by the spikes, flung up, fluttering down
    id: 'leaves', look: (_p, el) => only(el, 'nature', g([0, '#6aa83e', 1], [0.6, '#4e8a2c', 1], [0.85, '#5e6a2a', 0.9], [1, '#5e6a2a', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.02, count: 8 }, { time: 0.14, count: 8 }], lifetime: [0.9, 1.3], speed: [0.9, 1.5], size: [0.06, 0.1], rotation: [0, 360],
    shape: { type: 'cone', angle: 30, radius: R * 0.5 }, space: 'world', colorOverLifetime: [], gravity: 2.5,
    noise: { strength: 1.2, frequency: 1.5, scrollSpeed: 0.8, octaves: 2 },
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
  {
    // ice frost mist and poison gas: a low cloud creeping over the field (sickly green gas, cold blue-white vapour)
    id: 'creep', look: (_p, el) => (el === 'ice' ? g([0, '#a8c8d8', 0], [0.15, '#8aa8ba', 0.2], [0.6, '#7090a2', 0.11], [1, '#7896a8', 0])
      : el === 'poison' ? g([0, '#6e8a3a', 0], [0.15, '#5e7a30', 0.36], [0.6, '#4e6428', 0.2], [1, '#4e6428', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0.05, count: 6 }, { time: 0.22, count: 5 }], lifetime: [1.5, 2.0], speed: [0.1, 0.3], size: [0.75, 1.05], rotation: [0, 360],
    shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.08, 0],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // fire: heat shimmer over the field
    id: 'shimmer', look: (_p, el) => only(el, 'fire', g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [0.6, '#ffffff', 0.45], [1, '#ffffff', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.04, count: 1 }],
    lifetime: 1.0, size: 2.6, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
];

const gradientsFor = (el: El): Record<string, Gradient> => Object.fromEntries(layers.map((l) => [l.id, l.look(PAL[el], el)]));
// Base gradients (used by elements the effect does not define, e.g. neutral): the fire set without its flame tongues.
const emitters: Emitter[] = layers.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: e.id === 'flames' ? HIDDEN : gradientsFor('fire')[e.id]! }));

export default defineEffect({
  id: 'aoe/spikes',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: gradientsFor(el) }])),
  emitters,
  materials: {
    // the stone: a ramp over brightness with a wavering strata line between foot and tip; cracks late in life
    ...Object.fromEntries(ELS.map((el) => [`stone_${el}`, {
      nodes: [
        { node: 'distortion', strength: 0.18, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 2.4, scroll: [0, 0], octaves: 3, seed: 21 },
        { node: 'ramp', input: 'luma', gradient: STONE[el] },
        { node: 'dissolve', from: 0, to: 0.4, edge: 0.04, edgeColor: CRACK_EDGE[el] },
      ],
    }])),
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    patch: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.1 }] },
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
  lights: [
    { id: 'erupt', anchor: 'target', phase: 'impact', color: 'element', range: 4.5, intensity: [[0, 3.2], [0.12, 1.4], [0.5, 0.8], [1, 0.3]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 22, seconds: 0.35 }], hitstop: { seconds: 0.05 } },
});
