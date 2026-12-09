// muzzle/laser, realistic (basic): the firing flash of a laser emitter at the barrel, pointing at `to`. Very short; it
// hands over to the projectile. Layers:
// - flash cone: three noise-eroded tongues rooted at the lens and reaching forward along the firing axis, in blackbody
//   order (a hot white-yellow thin tip reaching furthest, an orange body, a soft deep-red root with a low-alpha rim;
//   lightning: blue-white core over a desaturated steel blue), with a near-white additive heart at the lens;
// - beam stub: a white-hot thread in a coloured sleeve and a soft glow, rooted at the lens and reaching forward for two to three
//   frames, tapering as it fades (the hand-over); a short soft lens glint;
// - fire: two splayed flame licks and embers (stretched, darker warm body) that arc down;
// - lightning: a small crackling arc clip (generated electric arc flipbook) and crackle streaks;
// - heat haze: a refraction streak along the bore with a faint warm tint, over the first frames;
// - vapour: a few large lobed smoke_column sprites climbing off the lens and doubling in size, lit top and dark
//   underside from the material ramp (warm soot for fire, cold slate for lightning).
// Basic tier: small and a little muted. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const l = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (l - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c, i) => (i === 4 ? c : mute(c, 0.15))) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  lightning: muted(['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff']),
};

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_a_s704.png' } as const;
const WISP_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const WISP_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
/** Vapour brightness -> warm soot greys (fire), dark to a lit top; never pale (pale smoke reads emissive). */
const SOOT: Gradient = g([[0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#8a8079', 1]]);
/** Vapour brightness -> cold slate (lightning: ozone vapour), dark underside to a lit blue-grey top. */
const SLATE: Gradient = g([[0, '#1c2029', 1], [0.45, '#363e4c', 1], [1, '#7a8596', 1]]);

const END = 1.15;
/** Stretched sprites that drift back slowly along -X reach FORWARD from the lens (length = drift x stretch). */
const DRIFT = 0.1;
const reach = (len: number) => +(len / DRIFT).toFixed(3);

/** Emitters are aimed (local +X points at `to`, so "forward" is +X). One particle at t unless overridden. */
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'impact', anchor: 'source', aim: true, space: 'local', loop: false, maxParticles: 1, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, colorOverLifetime: [], ...o,
});

/** Smoke alpha only (colour comes from the material ramp over the atlas luma). */
const smokeA = (a: number): Gradient => white([[0, 0], [0.25, a], [0.6, a * 0.7], [0.9, a * 0.3], [1, 0]]);

/** Flash ramps, dark to light: fire keeps its blackbody ramp; lightning gets a desaturated steel blue. */
const STEEL: Palette = ['#1c2230', '#3c4a64', '#7088ac', '#c6d6f2', '#f4f8ff'];

const look = (p: Palette, el: string, f: Palette = el === 'lightning' ? STEEL : p): Record<string, Gradient> => ({
  haze: white([[0, 0], [0.1, 0.9], [0.6, 0.6], [1, 0]]),
  haze_tint: g([[0, p[3], 0], [0.1, p[3], 0.14], [0.6, p[2], 0.06], [1, p[2], 0]]),
  vap_a: only(el, ['fire'], smokeA(0.8)),
  vap_b: only(el, ['fire'], smokeA(0.7)),
  cold_a: only(el, ['lightning'], smokeA(0.8)),
  cold_b: only(el, ['lightning'], smokeA(0.7)),
  // Flash cone, blackbody order (fire: white-yellow, orange, deep red, dark; lightning: blue-white to steel blue).
  cone_back: g([[0, f[1], 0.85], [0.4, f[1], 0.75], [0.75, f[0], 0.35], [1, f[0], 0]]),
  cone: g([[0, f[2], 1], [0.35, f[2], 1], [0.65, f[1], 0.75], [1, f[0], 0]]),
  cone_hot: g([[0, f[4], 1], [0.3, f[3], 1], [0.7, f[2], 0.6], [1, f[2], 0]]),
  glow: g([[0, f[2], 0.5], [0.5, f[1], 0.4], [1, f[0], 0]]),
  licks: only(el, ['fire'], g([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 0.9], [1, p[0], 0]])),
  embers: only(el, ['fire'], g([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, '#6a2a12', 1], [1, '#3a1a0e', 0]])),
  arcs: only(el, ['lightning'], white([[0, 0.9], [0.25, 1], [0.5, 0.7], [0.7, 0.2], [0.8, 0.8], [1, 0]])),
  crackle: only(el, ['lightning'], g([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 1], [1, p[0], 0]])),
  sleeve: g([[0, f[2], 0.9], [0.5, f[1], 0.8], [1, f[0], 0]]),
  bolt: g([[0, '#ffffff', 1], [0.5, p[4], 0.9], [1, p[3], 0]]),
  glint: g([[0, p[4], 0.8], [0.5, p[3], 0.5], [1, p[2], 0]]),
  heart: g([[0, '#ffffff', 1], [0.5, p[4], 0.9], [1, p[3], 0]]),
});

/** One vapour column sprite group: few large overlapping lobed columns off the lens, climbing and growing ~2x. */
const vapour = (id: string, tex: typeof WISP_A, material: string, bursts: { time: number; count: number }[], size: [number, number], v: [number, number, number]): Emitter => em({
  id, bursts, maxParticles: 3, lifetime: [1.12, 1.25], size, rotation: [-8, 8], speed: [0.03, 0.1],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: v,
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
  sizeOverLifetime: [[0, 0.7], [0.4, 1.15], [1, 1.9]],
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material, order: -1 },
});

// Draw order: vapour and haze (-1); flash cone, flavour layers (0); beam stub, glint (1); heart on top (2).
const emitters: Emitter[] = [
  vapour('vap_a', WISP_A, 'vapour', [{ time: 0.07, count: 1 }, { time: 0.24, count: 1 }], [0.62, 0.78], [0.22, 0.48, 0]),
  vapour('vap_b', WISP_B, 'vapour', [{ time: 0.15, count: 1 }], [0.55, 0.65], [0.12, 0.42, 0.03]),
  vapour('cold_a', WISP_A, 'cold_vapour', [{ time: 0.07, count: 1 }, { time: 0.24, count: 1 }], [0.62, 0.78], [0.22, 0.48, 0]),
  vapour('cold_b', WISP_B, 'cold_vapour', [{ time: 0.15, count: 1 }], [0.55, 0.65], [0.12, 0.42, 0.03]),
  em({
    // Heat haze: a refraction streak along the bore in front of the lens, over frames 1-4.
    id: 'haze', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.45, size: 0.85, space: 'world', velocity: [0.7, 0.12, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  }),
  em({
    // A faint warm streak of hot air with it, so the shimmer reads in a still frame.
    id: 'haze_tint', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.45, size: 0.55, space: 'world', velocity: [0.7, 0.12, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ragged', order: -1 },
  }),
  // Flash cone: three eroded tongues rooted at the lens, reaching forward (a dark wide root, a mid body, a hot thin
  // tip that reaches furthest), then shrinking back into the lens over two frames.
  em({
    id: 'cone_back', lifetime: 0.16, size: 0.5, velocity: [-DRIFT, 0, 0], sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.6, 0.8], [1, 0.3]],
    render: { mode: 'stretched', stretch: reach(1.0), texture: 'disc', blend: 'alpha', intensity: 1, material: 'ragged' },
  }),
  em({
    id: 'cone', lifetime: 0.2, size: 0.42, velocity: [-DRIFT, 0.004, 0], sizeOverLifetime: [[0, 0.6], [0.2, 1.05], [0.6, 0.8], [1, 0.3]],
    render: { mode: 'stretched', stretch: reach(1.25), texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'ragged' },
  }),
  em({
    id: 'cone_hot', lifetime: 0.17, size: 0.22, velocity: [-DRIFT, -0.003, 0], sizeOverLifetime: [[0, 0.7], [0.25, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: reach(1.6), texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'ragged' },
  }),
  // Fire: two short eroded flame licks splayed off the lens (up longer than down) and embers that arc down.
  em({
    id: 'licks', maxParticles: 2, lifetime: [0.12, 0.15], size: [0.16, 0.2],
    bursts: [{ time: 0, count: 1 }, { time: 0.02, count: 1 }], shape: { type: 'cone', angle: 35, radius: 0.02 },
    velocity: [2.4, 0.6, 0], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'lick' },
  }),
  em({
    id: 'embers', maxParticles: 10, lifetime: [0.4, 0.65], size: [0.032, 0.046], speed: [0.6, 1.8],
    bursts: [{ time: 0.01, count: 6 }, { time: 0.05, count: 4 }], shape: { type: 'cone', angle: 35, radius: 0.03 },
    velocity: [2.0, 0.6, 0], gravity: 5, space: 'world', sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4 },
  }),
  // Lightning: a small crackling arc at the lens, and crackle streaks that jitter out.
  em({
    id: 'arcs', lifetime: 0.2, size: 0.3, rotation: [-20, 20], sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.7]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 29, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 0.9, material: 'clip' },
  }),
  em({
    id: 'crackle', maxParticles: 10, lifetime: [0.08, 0.2], size: [0.026, 0.036], speed: [0.6, 1.4],
    bursts: [{ time: 0.0, count: 5 }, { time: 0.06, count: 3 }, { time: 0.13, count: 2 }], shape: { type: 'sphere', radius: 0.04 },
    velocity: [1.8, 0, 0], noise: { strength: 0.7, frequency: 6, scrollSpeed: 3, octaves: 1 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.6 },
  }),
  // Beam stub: the hand-over, rooted at the lens and reaching forward for two to three frames, tapering as it fades.
  em({
    id: 'sleeve', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.32, size: 0.17, velocity: [-DRIFT, 0, 0],
    sizeOverLifetime: [[0, 0.8], [0.15, 1], [0.7, 0.7], [1, 0.2]],
    render: { mode: 'stretched', stretch: reach(2.1), texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'ragged', order: 1 },
  }),
  em({
    // Glow sleeve: a soft light bloom around the beam stub, held through the third frame.
    id: 'glow', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.3, size: 0.24, velocity: [-DRIFT, 0, 0],
    sizeOverLifetime: [[0, 0.8], [0.15, 1], [0.7, 0.8], [1, 0.3]],
    render: { mode: 'stretched', stretch: reach(2.1), texture: 'soft_circle', blend: 'alpha', intensity: 1.1, order: 1 },
  }),
  em({
    id: 'bolt', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.3, size: 0.065, velocity: [-DRIFT, 0, 0],
    sizeOverLifetime: [[0, 0.8], [0.15, 1], [0.7, 0.6], [1, 0.15]],
    render: { mode: 'stretched', stretch: reach(2.1), texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  }),
  em({
    // Lens glint: a short soft line through the lens, behind the cone (longer back than forward), two frames.
    id: 'glint', lifetime: 0.1, size: 0.03, velocity: [DRIFT, 0.003, 0], sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: reach(0.35), texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  }),
  em({
    // Heart: the near-white hot point at the lens, the brightest value, two frames.
    id: 'heart', lifetime: 0.17, size: 0.28, sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.6, 0.7], [1, 0.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 },
  }),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'muzzle/laser',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'dissipation', start: 0.15, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Ragged: a soft disc warped and noise-eroded so its rim is uneven, never a clean circle.
    ragged: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.3, scroll: [0.2, 0.1] },
      { node: 'noise', scale: 0.8, scroll: [0.3, 0.2], octaves: 2, seed: 17 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.35, edgeColor: '#4a3c3c' },
      { node: 'soft', distance: 0.2 },
    ] },
    // Firm: the backing, eroded less so it keeps a solid dark body on a light background.
    firm: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 1.1, scroll: [0.15, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0.25, 0.15], octaves: 2, seed: 41 },
      { node: 'dissolve', from: 0, to: 0.15, edge: 0.2, edgeColor: '#3a2c2c' },
    ] },
    // Lick: a stretched soft blob eroded along its length into a torn flame tongue.
    lick: { nodes: [
      { node: 'distortion', strength: 0.24, scale: 1.2, scroll: [0.5, 0] },
      { node: 'noise', scale: 0.6, scroll: [0.35, 0], octaves: 2, seed: 19 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#c8622a' },
      { node: 'soft', distance: 0.2 },
    ] },
    clip: { nodes: [{ node: 'flipbook', blend: true }] },
    vapour: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    cold_vapour: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SLATE }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 4, scroll: [0, 0.8], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 1.4], [0.5, 0.8], [1, 0.2]], range: 0.6 },
    { id: 'cool', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 0.3], [0.4, 0.1], [1, 0]], range: 0.6 },
  ],
});
