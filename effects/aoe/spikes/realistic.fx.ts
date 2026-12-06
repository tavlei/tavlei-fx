// aoe/spikes, realistic: a field of spikes erupts across a target area, not at the caster. Telegraph: the ground over
// the whole circle darkens in an uneven patch whose edge is the real radius, and the element seeps up through it in
// flickering spots (heat glow, static, frost, spores, gas). Impact: spikes ram up out of the ground all over the area
// in four staggered waves, each one popping its own little burst at its foot (a short hot flash stretched up along the
// thrust, a dust puff and grit), so the eruption ripples unevenly across the field instead of one blast. The spikes are
// cone meshes whose rock takes the element's ramp: dark at the foot, a lit upper part, hot when fresh and cooling;
// fire glowing magma stone, lightning dark crystal, ice blue crystal, nature thorn, poison sickly bone-green. A low dust
// haze hangs over the field and lingers. The element adds its own layer: fire embers and heat shimmer, lightning arcs
// jumping across the field, ice frost mist, nature torn leaves, poison a creeping gas. Hold: the field stands. Then the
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
  fire: { hot: '#fff2c8', light: '#ffb23a', mid: '#ee5a14', low: '#a3200c', dust: ['#5e5450', '#3e3634'], patch: '#1e0e0a' },
  lightning: { hot: '#fbfcff', light: '#cfe0ff', mid: '#8fa8ff', low: '#5148c8', dust: ['#6c7084', '#4e5266'], patch: '#14122a' },
  ice: { hot: '#f2fcff', light: '#b5ebf7', mid: '#5ec4e6', low: '#2a6f9c', dust: ['#7890a2', '#566e80'], patch: '#0c1e2e' },
  nature: { hot: '#f0ffd8', light: '#b4e68a', mid: '#5ab83a', low: '#2a6a22', dust: ['#6e6a52', '#4e4a38'], patch: '#16200e' },
  poison: { hot: '#fafde0', light: '#d2f060', mid: '#8cd41f', low: '#3f7a14', dust: ['#646c4c', '#464e34'], patch: '#141c0a' },
};

/** Spike mesh: a five-sided cone along +Y, 1 m tall at size 1, origin at the base. */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.12, radiusTop: 0, height: 1, segments: 5 };
/** An opaque value strip (alpha 1): darker foot, lit upper part; the stone material maps its brightness onto the element ramp. */
const SOLID = { file: 'textures/toon/spike_band.png' };
const LEAF = { file: 'textures/toon/leaf.png' };

type Layer = Emitter & { look: (p: Pal, el: El) => Gradient };
const only = (el: El, want: El, grad: Gradient) => (el === want ? grad : HIDDEN);

/** Spike grey over life: the strip's brightness times this picks the stone ramp (fresh, settled, sinking). */
const SPIKE_GREY = g([0, '#f4f4f4', 1], [0.12, '#f0f0f0', 1], [0.32, '#dcdcdc', 1], [0.9, '#c4c4c4', 1], [1, '#c4c4c4', 0]);

/** One field per element (each with its own stone material and foot bursts); the other elements' fields are fully
 * transparent, so only the shown element's spikes and their foot bursts are seen. */
const fieldFor = (el: El): Layer[] => [
  {
    // the field: spikes ram up across the area in four staggered waves, stand, then crack and sink one by one
    id: `spikes_${el}`, look: (_p, e) => only(e, el, SPIKE_GREY),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 6 }, { time: 0.06, count: 7 }, { time: 0.12, count: 8 }, { time: 0.19, count: 6 }],
    lifetime: [1.0, 1.45], size: [0.5, 1.05], rotation3d: [[-18, 18], [0, 360], [-18, 18]],
    shape: { type: 'circle', radius: R }, space: 'world', colorOverLifetime: [],
    subEmitters: ['flash', 'dust', 'grit'].map((f) => ({ trigger: 'birth' as const, emitter: `foot_${f}_${el}` })),
    sizeOverLifetime: [[0, 0], [0.04, 1.1], [0.08, 0.97], [0.12, 1], [0.7, 1], [1, 0.3]],
    render: { mode: 'mesh', mesh: SPIKE, texture: SOLID, blend: 'alpha', intensity: 1, material: `stone_${el}` },
  },
  {
    // at each spike's foot: a short hot flash stretched up along the thrust, one or two frames
    sub: true, id: `foot_flash_${el}`, look: (p, e) => only(e, el, g([0, '#ffffff', 1], [0.3, p.hot, 0.8], [0.7, p.light, 0.3], [1, p.mid, 0])),
    anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.09, size: 0.22, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, 3.5, 0],
    render: { mode: 'stretched', stretch: 0.18, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // at each spike's foot: a dust puff that billows out low and settles
    sub: true, id: `foot_dust_${el}`, look: (p, e) => only(e, el, g([0, p.dust[1], 0.4], [0.1, p.dust[1], 0.45], [0.5, p.dust[0], 0.24], [1, p.dust[0], 0])),
    anchor: 'target', loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.8, 1.2], speed: [0.2, 0.45], size: [0.22, 0.32], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    colorOverLifetime: [], velocity: [0, 0.25, 0], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // at each spike's foot: grit thrown up, falling and skipping
    sub: true, id: `foot_grit_${el}`, look: (_p, e) => only(e, el, g([0, '#5e5044', 1], [0.75, '#44382e', 1], [1, '#44382e', 0])),
    anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.4, 0.65], speed: [1.6, 2.6], size: [0.02, 0.035], shape: { type: 'cone', angle: 35, radius: 0.05 }, space: 'world',
    colorOverLifetime: [], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
];

/** Stone per element, a ramp over brightness: the foot of the strip lands low (dark), the lit upper part high. A fresh
 * spike's tip reaches the hot top of the ramp and cools down it as the grey drops: fire dark obsidian with an ember
 * tip, lightning dark crystal, ice blue crystal, nature bark with green thorn tips, poison bone-green. */
const STONE: Record<El, Gradient> = {
  fire: g([0, '#120c0a', 1], [0.3, '#2a221e', 1], [0.45, '#3e3430', 1], [0.6, '#6a4a3a', 1], [0.75, '#a4521f', 1], [0.9, '#ee7a24', 1], [1, '#fff2c8', 1]),
  lightning: g([0, '#14132a', 1], [0.25, '#24264a', 1], [0.45, '#3a4074', 1], [0.65, '#6676b4', 1], [0.85, '#b4c4ff', 1], [1, '#f4f7ff', 1]),
  ice: g([0, '#0c2438', 1], [0.25, '#1e5a80', 1], [0.45, '#3f9cc6', 1], [0.62, '#7fd0ec', 1], [0.82, '#c0eef8', 1], [1, '#f2fcff', 1]),
  nature: g([0, '#1a140c', 1], [0.25, '#3a2c1a', 1], [0.45, '#4e4424', 1], [0.6, '#56702a', 1], [0.8, '#86b048', 1], [1, '#d4f0a0', 1]),
  poison: g([0, '#161c0a', 1], [0.25, '#2e3818', 1], [0.45, '#4e5a2a', 1], [0.62, '#7a8a3a', 1], [0.82, '#b8cc66', 1], [1, '#f0f8c8', 1]),
};

const layers: Layer[] = [
  {
    // telegraph: the ground over the whole area darkens in an uneven patch; it stays scorched to the end
    id: 'patch', look: (p) => g([0, p.patch, 0], [0.12, p.patch, 0.5], [0.2, p.patch, 0.72], [0.85, p.patch, 0.6], [1, p.patch, 0]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 2.5, size: 2 * R * 1.12, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [0, 0.01, 0], sizeOverLifetime: [[0, 0.55], [0.1, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'patch' },
  },
  {
    // telegraph: the element seeps up through the ground in flickering spots all over the area
    id: 'seep', look: (p) => g([0, p.light, 0], [0.3, p.mid, 0.55], [0.7, p.low, 0.3], [1, p.low, 0]),
    phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 24,
    bursts: [{ time: 0.02, count: 8 }, { time: 0.1, count: 8 }, { time: 0.18, count: 6 }], lifetime: [0.18, 0.3], size: [0.25, 0.45], rotation: [0, 360],
    shape: { type: 'circle', radius: R * 0.95 }, space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'seep' },
  },
  ...ELS.flatMap(fieldFor),
  {
    // the edge: invisible carriers race out from the centre and die on the real radius, each kicking a dust puff there
    id: 'rim_carrier', look: () => HIDDEN, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0, count: 9 }, { time: 0.05, count: 6 }], lifetime: 0.14, speed: R / 0.14, size: 0.01,
    shape: { type: 'circle', radius: 0.01 }, space: 'world', colorOverLifetime: [], subEmitters: [{ trigger: 'death', emitter: 'rim_dust' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
  },
  {
    // the edge dust: a puff shoved up and outward at the rim, rolling and settling (a dust edge, not a drawn ring)
    sub: true, id: 'rim_dust', look: (p) => g([0, p.dust[1], 0.35], [0.1, p.dust[1], 0.45], [0.5, p.dust[0], 0.24], [1, p.dust[0], 0]),
    anchor: 'target', loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0, count: 2 }],
    lifetime: [1.0, 1.4], speed: [0.15, 0.35], size: [0.26, 0.38], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    colorOverLifetime: [], velocity: [0, 0.3, 0], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // dust haze hanging low over the field, outliving the spikes
    id: 'haze_dust', look: (p) => g([0, p.dust[0], 0], [0.15, p.dust[0], 0.3], [0.6, p.dust[1], 0.18], [1, p.dust[1], 0]),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0.06, count: 6 }, { time: 0.16, count: 6 }], lifetime: [1.6, 2.1], speed: [0.05, 0.15], size: [0.5, 0.75], rotation: [0, 360],
    shape: { type: 'circle', radius: R * 0.85 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.2, 0],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
  },
  // ---- element layers ----
  {
    // fire embers and lightning arcs and nature spores share one additive streak look; physics follow the fire embers
    id: 'embers', look: (_p, el) => only(el, 'fire', g([0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#ee5a14', 0.85], [1, '#a3200c', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0.05, count: 12 }, { time: 0.2, count: 10 }, { time: 0.45, count: 6 }], lifetime: [0.7, 1.1], speed: [0.2, 0.5], size: [0.016, 0.028],
    shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0.05, 1.0, 0], gravity: -0.3,
    noise: { strength: 0.7, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // lightning: arcs jumping across the field between the spikes, in flickering bursts
    id: 'arcs', look: (_p, el) => only(el, 'lightning', g([0, '#fbfcff', 1], [0.4, '#cfe0ff', 1], [1, '#8fa8ff', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 44,
    bursts: [{ time: 0.03, count: 10 }, { time: 0.12, count: 10 }, { time: 0.24, count: 8 }, { time: 0.4, count: 8 }, { time: 0.62, count: 6 }],
    lifetime: [0.05, 0.1], speed: [4, 7], size: [0.02, 0.035], shape: { type: 'sphere', radius: R * 0.7 }, space: 'world', colorOverLifetime: [],
    velocity: [0, 0.6, 0], render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    // nature: spores drifting up off the field; poison: none (its gas carries it)
    id: 'spores', look: (_p, el) => only(el, 'nature', g([0, '#f0ffd8', 0], [0.2, '#d8f4a8', 0.9], [0.7, '#b4e68a', 0.6], [1, '#5ab83a', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.1, count: 12 }, { time: 0.35, count: 8 }], lifetime: [1.0, 1.6], speed: [0.05, 0.2], size: [0.02, 0.035],
    shape: { type: 'circle', radius: R * 0.85 }, space: 'world', colorOverLifetime: [], velocity: [0.05, 0.5, 0],
    noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // nature: leaves torn loose by the spikes, flung up, fluttering down
    id: 'leaves', look: (_p, el) => only(el, 'nature', g([0, '#6aa83e', 1], [0.6, '#4e8a2c', 1], [0.85, '#5e6a2a', 0.9], [1, '#5e6a2a', 0])),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.02, count: 8 }, { time: 0.14, count: 8 }], lifetime: [0.9, 1.3], speed: [1.2, 2.2], size: [0.06, 0.1], rotation: [0, 360],
    shape: { type: 'cone', angle: 40, radius: R * 0.8 }, space: 'world', colorOverLifetime: [], gravity: 2.5,
    noise: { strength: 1.2, frequency: 1.5, scrollSpeed: 0.8, octaves: 2 },
    collision: { plane: 'ground', bounce: 0, dampen: 0.8, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
  },
  {
    // ice frost mist and poison gas: a low cloud creeping over the field (sickly green gas, cold blue-white vapour)
    id: 'creep', look: (_p, el) => (el === 'ice' ? g([0, '#a8c8d8', 0], [0.15, '#90b0c2', 0.26], [0.6, '#7896a8', 0.14], [1, '#7896a8', 0])
      : el === 'poison' ? g([0, '#6e8a3a', 0], [0.15, '#5e7a30', 0.36], [0.6, '#4e6428', 0.2], [1, '#4e6428', 0]) : HIDDEN),
    phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    bursts: [{ time: 0.05, count: 6 }, { time: 0.22, count: 5 }], lifetime: [1.5, 2.0], speed: [0.1, 0.3], size: [0.75, 1.05], rotation: [0, 360],
    shape: { type: 'circle', radius: R * 0.9 }, space: 'world', colorOverLifetime: [], velocity: [0, 0.08, 0],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust' },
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
const emitters: Emitter[] = layers.map(({ look: _look, ...e }) => ({ ...e, colorOverLifetime: gradientsFor('fire')[e.id]! }));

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
        { node: 'dissolve', from: 0, to: 0.4, edge: 0.04, edgeColor: '#1a1410' },
      ],
    }])),
    patch: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.1 }] },
    seep: { nodes: [{ node: 'distortion', strength: 0.14, scale: 1.2, scroll: [0, 0.2] }] },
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
    { id: 'erupt', anchor: 'target', phase: 'impact', color: 'element', range: 4.5, intensity: [[0, 2], [0.4, 1.2], [1, 0.5]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 22, seconds: 0.35 }], hitstop: { seconds: 0.05 } },
});
