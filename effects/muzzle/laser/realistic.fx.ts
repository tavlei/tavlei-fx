// muzzle/laser, realistic (basic): the firing flash of a laser emitter at the barrel, pointing at `to`. Very short; it
// hands over to the projectile. Layers:
// - flash: a small bright disc at the lens, noise-eroded so its edge is ragged (never a clean circle), an alpha body in
//   the element's mid tone over a darker backing (reads on a light background), and a near-white additive heart that
//   holds for two to three frames;
// - glint: a thin soft anamorphic lens glint through the lens, longer behind than ahead, gone in two frames;
// - bolt: a short white-hot stub shooting forward out of the disc with a coloured sleeve (the hand-over);
// - tip: the lens itself stays hot and cools down its ramp (white, mid, deep, dark) over half a second;
// - fire: two short eroded flame licks at the lens and a few embers with a darker warm body that arc down and fade;
// - lightning: a small crackling arc clip (generated electric arc flipbook) and blue crackle sparks that flicker out;
// - residue: a heat-haze quad and one thin, low-value vapour wisp (smoke_column, soot ramp) off the hot lens; no smoke mass.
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
/** Vapour brightness -> dark warm soot greys (never pale: pale smoke reads emissive on the dark sheet). */
const SOOT: Gradient = g([[0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]]);

const END = 0.9;

/** Emitters are aimed (local +X points at `to`, so "forward" is +X). One particle at t unless overridden. */
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'impact', anchor: 'source', aim: true, space: 'local', loop: false, maxParticles: 1, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, colorOverLifetime: [], ...o,
});

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  haze: white([[0, 0], [0.12, 0.8], [1, 0]]),
  wisp: white([[0, 0], [0.15, 0.45], [0.6, 0.3], [1, 0]]),
  wisp_b: white([[0, 0], [0.15, 0.38], [0.6, 0.25], [1, 0]]),
  backing: g([[0, p[1], 0.95], [0.4, p[1], 0.8], [0.75, p[0], 0.3], [1, p[0], 0]]),
  body: g([[0, p[2], 1], [0.3, p[2], 1], [0.65, p[1], 0.9], [1, p[1], 0]]),
  tip: g([[0, p[4], 1], [0.15, p[3], 1], [0.4, p[2], 0.95], [0.7, p[1], 0.8], [1, p[0], 0]]),
  licks: only(el, ['fire'], g([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.9], [1, p[1], 0]])),
  embers: only(el, ['fire'], g([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, '#6a2a12', 1], [1, '#3a1a0e', 0]])),
  arcs: only(el, ['lightning'], white([[0, 0.9], [0.2, 1], [0.5, 0.75], [0.7, 0.2], [0.8, 0.9], [1, 0]])),
  crackle: only(el, ['lightning'], g([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 1], [1, p[0], 0]])),
  sleeve: g([[0, p[1], 1], [0.5, p[1], 0.95], [1, p[0], 0]]),
  bolt: g([[0, '#ffffff', 1], [0.6, p[4], 0.9], [1, p[3], 0]]),
  glint_up: g([[0, p[4], 0.9], [0.5, p[3], 0.6], [1, p[2], 0]]),
  glint_dn: g([[0, p[4], 0.8], [0.5, p[3], 0.5], [1, p[2], 0]]),
  heart: g([[0, '#ffffff', 1], [0.55, p[4], 0.95], [1, p[3], 0]]),
});

// Draw order: haze and vapour (-1); backing, body, lens tip, flavour layers (0); bolt, glint (1); heart on top (2).
const emitters: Emitter[] = [
  em({
    // Heat haze: one subtle quad over the lens.
    id: 'haze', bursts: [{ time: 0.01, count: 1 }], lifetime: 0.45, size: 0.6, space: 'world', velocity: [0.3, 0.2, 0],
    sizeOverLifetime: [[0, 0.7], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  }),
  em({
    // Vapour: a thin dark wisp off the hot lens, climbing and shearing back (scale of the shot, not a cloud).
    id: 'wisp', bursts: [{ time: 0.06, count: 1 }], maxParticles: 2, lifetime: [0.8, 0.85], size: 0.36, rotation: [-6, 6],
    space: 'world', velocity: [0.12, 0.42, 0], textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
    sizeOverLifetime: [[0, 0.45], [0.4, 0.9], [1, 1.3]],
    render: { mode: 'billboard', texture: WISP_A, blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  }),
  em({
    id: 'wisp_b', bursts: [{ time: 0.16, count: 1 }], maxParticles: 2, lifetime: [0.7, 0.72], size: 0.3, rotation: [-8, 8],
    space: 'world', velocity: [0.05, 0.36, 0.02], textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 1 },
    sizeOverLifetime: [[0, 0.45], [0.4, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: WISP_B, blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  }),
  em({
    // Backing: a darker ragged halo under the disc so the flash keeps its shape on a light background.
    id: 'backing', lifetime: 0.16, size: 0.46, rotation: [0, 360], sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, material: 'firm' },
  }),
  em({
    // Disc flash body: the element's mid tone, eroded at the rim, pops and shrinks.
    id: 'body', lifetime: 0.18, size: 0.56, rotation: [0, 360], sizeOverLifetime: [[0, 0.55], [0.2, 1.05], [0.6, 0.85], [1, 0.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'ragged' },
  }),
  em({
    // The lens stays hot and cools down its ramp after the shot.
    id: 'tip', lifetime: 0.62, size: 0.13, sizeOverLifetime: [[0, 1.3], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
  }),
  // Fire: two short eroded flame licks off the lens (forward-up longer than forward-down) and a few embers.
  em({
    id: 'licks', maxParticles: 2, lifetime: [0.1, 0.13], size: [0.17, 0.22], speed: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.02, count: 1 }], shape: { type: 'cone', angle: 30, radius: 0.02 },
    velocity: [2.6, 0.5, 0], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'lick' },
  }),
  em({
    id: 'embers', maxParticles: 9, lifetime: [0.35, 0.6], size: [0.032, 0.046], speed: [0.6, 1.6],
    bursts: [{ time: 0.01, count: 6 }, { time: 0.05, count: 3 }], shape: { type: 'cone', angle: 40, radius: 0.03 },
    velocity: [1.6, 0.5, 0], gravity: 5, space: 'world', sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.4 },
  }),
  // Lightning: a small crackling arc at the lens, and crackle sparks that jitter out.
  em({
    id: 'arcs', lifetime: 0.2, size: 0.36, rotation: [-20, 20], sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.8]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 29, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 0.9, material: 'clip' },
  }),
  em({
    id: 'crackle', maxParticles: 10, lifetime: [0.08, 0.2], size: [0.026, 0.036], speed: [0.6, 1.4],
    bursts: [{ time: 0.0, count: 5 }, { time: 0.06, count: 3 }, { time: 0.13, count: 2 }], shape: { type: 'sphere', radius: 0.04 },
    velocity: [1.8, 0, 0], noise: { strength: 0.7, frequency: 6, scrollSpeed: 3, octaves: 1 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.6 },
  }),
  // Bolt: the hand-over, a short stub leaving the disc forward; coloured sleeve under a white-hot core.
  em({
    id: 'sleeve', bursts: [{ time: 0.015, count: 1 }], lifetime: 0.09, size: 0.1, velocity: [14, 0, 0],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'ragged', order: 1 },
  }),
  em({
    id: 'bolt', bursts: [{ time: 0.015, count: 1 }], lifetime: 0.09, size: 0.045, velocity: [14, 0, 0],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  }),
  // Lens glint: a thin soft anamorphic line through the lens, longer behind than ahead (not a cross, not a star).
  em({
    id: 'glint_up', lifetime: 0.1, size: 0.028, velocity: [-1.5, 0.04, 0], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  }),
  em({
    id: 'glint_dn', lifetime: 0.08, size: 0.024, velocity: [0.9, -0.03, 0], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 1 },
  }),
  em({
    // Heart: the near-white centre of the disc, the brightest value, two to three frames.
    id: 'heart', lifetime: 0.19, size: 0.22, sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.6, 0.7], [1, 0.2]],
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
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 1.4], [0.5, 0.8], [1, 0.2]], range: 0.6 },
    { id: 'cool', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 0.3], [0.4, 0.1], [1, 0]], range: 0.6 },
  ],
});
