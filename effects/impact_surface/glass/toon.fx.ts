// impact_surface/glass, toon (physical): a shot hits a pane of glass lying on the ground. Impact: a cold six-ray flash
// (dark-backed) pops for two frames and a star-shaped crack snaps open on the glass (dark lip, cold rim, white fissure),
// overshooting its size by a hair and settling. A spray of sharp shards and thin slivers (tapered blades stretched along
// their flight, so they turn as they arc over and fall) catches the light as it leaves, goes steel blue, and flashes
// once more mid-fall before the pieces tinkle onto the ground. Linger: outlined four-point glints twinkle on and off
// at different places over several frames. Almost no dust. Dissipation: the crack stays and steps down in alpha.
// Uses its own cold glass ramp (the physical ramp is warm); every band has its own luminance for the neutral tint.
// Basic tier. Elevated rig view so the crack decal reads. Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cold glass ramp, dark to light: outline slate, steel body, cold rim, ice highlight, near-white glint. */
const GLASS: Palette = ['#1a2636', '#3d6280', '#7cb0d0', '#c6eaf6', '#f6fdff'];
const p = GLASS;
/** Cool slate ramp for the explicit neutral element, dark to light (as death/electrocute): outline, body, rim, core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Neutral gradients: every colour of the authored ones swapped through `map` (band times and alphas kept). */
const recolour = (g: Gradient, map: Record<string, string>): Gradient => g.map((k) => ({ ...k, color: map[k.color] ?? k.color }));
/** Own ramp -> neutral, stop by stop; extra colours to slate stops of their own luminance. */
const toNeutral = (): Record<string, string> => ({ ...Object.fromEntries(GLASS.map((c, i) => [c, NEUTRAL[i]!])) });


/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'flash' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
const ground = { plane: 'ground' as const, bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.15 };
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

// Crack decal: file textures at the default order (order -1 file decals did not show on the web, ground_slam/crack).
const CRACK = (layer: 'lip' | 'rim' | 'core') => ({ file: `textures/toon/crack_sharp_${layer}.png` });
const CRACK_SIZE = 3.6;
const crackPop: [number, number][] = [[0, 0.35], [0.05, 1.08], [0.1, 1], [1, 1]];
const decal = (id: string, layer: 'lip' | 'rim' | 'core', grad: Gradient): Emitter => em({
  id, phase: 'impact', lifetime: 1.0, size: CRACK_SIZE, rotation: 8, colorOverLifetime: grad, sizeOverLifetime: crackPop,
  render: { mode: 'horizontal', texture: CRACK(layer), blend: 'alpha', intensity: 1 },
});
/** Twinkle: on, off, on, off, a last small flash; each glint lives long enough to show it over several frames. */
const twinkle: [number, number][] = [[0, 0.2], [0.08, 1.2], [0.2, 0.9], [0.3, 0], [0.42, 0], [0.5, 1], [0.6, 0.7], [0.7, 0], [0.8, 0], [0.86, 0.6], [1, 0]];
const glintSub = { sub: true, phase: undefined, space: 'world' as const, maxParticles: 8, lifetime: 0.62, gravity: 0.6, rotation: 12 };

const emitters: Emitter[] = [
  // The crack: dark lip, cold rim, white fissure; the fissure cools to ice, then the whole crack steps down.
  decal('crack_lip', 'lip', bandsAt([[0, p[0], 1], [0.7, p[0], 0.6], [0.88, p[0], 0.3]])),
  decal('crack_rim', 'rim', bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.7, p[2], 0.6], [0.88, p[2], 0.3]])),
  decal('crack', 'core', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[3], 0.6], [0.88, p[3], 0.3]])),
  // Shards: sharp blades thrown up and out; bright as they leave, steel blue, a flash of light mid-fall, then down.
  em({
    id: 'shards', phase: 'impact', lifetime: [0.6, 0.8], size: [0.2, 0.28], speed: [2.2, 3.6], maxParticles: 16,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 3.8, 0], gravity: 10,
    collision: ground,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[1], 1], [0.45, p[3], 1], [0.55, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.4]], render: streak(0.09),
  }),
  // Slivers: thinner, faster splinters that fly wider and land first.
  em({
    id: 'slivers', phase: 'impact', lifetime: [0.42, 0.6], size: [0.11, 0.14], speed: [3, 4.4], maxParticles: 18,
    bursts: [{ time: 0.01, count: 16 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 2.6, 0], gravity: 12,
    collision: ground,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[1], 1], [0.8, p[0], 0.8]]),
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]], render: streak(0.06),
  }),
  // Glint carriers: unseen, they fly out with the shards and drop a twinkling glint where each one dies.
  em({
    id: 'glint_seed', phase: 'impact', lifetime: [0.06, 0.32], size: 0.05, speed: [1.2, 2.4], maxParticles: 8,
    bursts: [{ time: 0.02, count: 7 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.6, 0], gravity: 3,
    colorOverLifetime: hidden, render: sprite('disc'),
    subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }],
  }),
  em({ id: 'glint_back', ...glintSub, size: 0.62, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: twinkle, render: sprite('star', 2) }),
  em({ id: 'glint', ...glintSub, size: 0.46, colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), sizeOverLifetime: twinkle, render: sprite('star', 2) }),
  // Flash: a cold six-ray burst, two frames, dark-backed.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.13, size: 2.7, rotation: 18, colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.3]], render: sprite('flash', 1),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.25, rotation: 18, colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.3]], render: sprite('flash', 1),
  }),
];

export default defineEffect({
  id: 'impact_surface/glass',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, recolour(e.colorOverLifetime, toNeutral())])) },
  },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 32, seconds: 0.06 }] },
  rigView: 'elevated',
});
