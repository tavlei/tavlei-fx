// impact_surface/bone, toon (physical): a shot hits bone. Impact: a chalky ivory ray burst pops for two frames over a
// slate-brown outline, and a short jagged crack snaps open on the surface (slate-brown lip, ivory chipped rim, dark
// fissure). Splinters: long thin ivory slivers flick up and out, arc over and skid; chips: short blunt ivory flakes
// tumble (their faces turn ivory/tan in turn) and bounce. Bone dust: a small cluster of pale chalky lobed puffs, each
// with its own slate-brown outline shell, blooms low over the hit, hangs and shrinks away. Dissipation: the dust shrinks
// out, the crack stays last and steps down. Own ivory bone ramp (warm chalk, not grey); every band has its own value.
// Basic tier. Elevated rig view so the crack reads. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Bone, dark to light: slate-brown outline, marrow tan, aged ivory, chalk ivory, near-white. */
const BONE: Palette = ['#2e2a2c', '#6b5e52', '#b8a688', '#e6dcc4', '#fbf7ec'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless), mapped stop by stop. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#b4c4d8', '#eef3f8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'flash' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const CRACK = (layer: 'lip' | 'rim' | 'core') => ({ mode: 'horizontal' as const, texture: { file: `textures/toon/crack_sharp_${layer}.png` }, blend: 'alpha' as const, intensity: 1, order: -1 });
const skid = { plane: 'ground' as const, bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.15 };

/** Dust puff over its life: pops in, swells a little while it hangs, then shrinks away (no alpha fade). */
const PUFF: [number, number][] = [[0, 0.3], [0.12, 1.08], [0.22, 1], [0.6, 1.06], [0.8, 0.6], [1, 0]];
/** Crack: pops open with overshoot, holds. */
/** Crack: pops open with overshoot, holds. */
const CRACK_POP: [number, number][] = [[0, 0.3], [0.05, 1.12], [0.1, 1], [1, 1]];
const POP: [number, number][] = [[0, 0.6], [0.3, 1.2], [1, 0.5]];

function build(p: Palette): Emitter[] {
const dustSub = { sub: true, space: 'world' as const, maxParticles: 8, lifetime: [0.7, 0.8] as [number, number], velocity: [0, 0.35, 0] as [number, number, number], sizeOverLifetime: PUFF, rotation: [0, 360] as [number, number] };

return [
  // Crack: a short jagged split in the bone: slate-brown lip, ivory chipped rim, dark fissure; outlasts the rest.
  em({ id: 'crack_lip', phase: 'impact', lifetime: 1.1, size: 1.35, rotation: 35, sizeOverLifetime: CRACK_POP,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.72, p[1], 0.6], [0.86, p[1], 0.3]]), render: CRACK('lip') }),
  em({ id: 'crack_rim', phase: 'impact', lifetime: 1.1, size: 1.35, rotation: 35, sizeOverLifetime: CRACK_POP,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.72, p[3], 0.6], [0.86, p[2], 0.3]]), render: CRACK('rim') }),
  em({ id: 'crack', phase: 'impact', lifetime: 1.1, size: 1.35, rotation: 35, sizeOverLifetime: CRACK_POP,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.72, p[0], 0.6], [0.86, p[0], 0.3]]), render: CRACK('core') }),
  // Bone dust: unseen carriers puff out low and leave an outlined chalky puff where each stops.
  em({ id: 'dust_seed', phase: 'impact', lifetime: [0.08, 0.16], size: 0.05, speed: [1.8, 2.6], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.6, 0],
    colorOverLifetime: hidden, render: sprite('disc'),
    subEmitters: [{ trigger: 'death', emitter: 'dust_back' }, { trigger: 'death', emitter: 'dust' }] }),
  em({ id: 'dust_back', ...dustSub, size: [0.6, 0.7], colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.85]]), render: sprite('puff') }),
  em({ id: 'dust', ...dustSub, size: [0.47, 0.56], colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.55, p[2], 1]]), render: sprite('puff') }),
  // Chips: short blunt ivory flakes at random angles, tumbling (faces turn ivory / tan in turn), falling and bouncing.
  em({ id: 'chips', phase: 'impact', lifetime: [0.55, 0.75], size: [0.2, 0.28], speed: [1.4, 2.4], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 3.4, 0], gravity: 9,
    rotation: [0, 360], collision: skid,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.18, p[2], 1], [0.4, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.08, 1.15], [0.18, 1], [0.8, 1], [1, 0]], render: sprite('streak', 1) }),
  // Splinters: long thin ivory slivers flicked up and out; dark-edged backing slivers under them keep them on light.
  em({ id: 'splinters_back', phase: 'impact', lifetime: [0.5, 0.65], size: [0.17, 0.2], speed: [2.4, 3.4], maxParticles: 9,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 3.6, 0], gravity: 10,
    collision: skid, colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: streak(0.1, 1) }),
  em({ id: 'splinters', phase: 'impact', lifetime: [0.5, 0.65], size: [0.12, 0.14], speed: [2.4, 3.4], maxParticles: 9,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 3.6, 0], gravity: 10,
    collision: skid, colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.65, p[2], 1]]), sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: streak(0.1, 1) }),
  // Flash: a chalky ray burst, two frames, slate-backed, over everything.
  em({ id: 'flash_back', phase: 'impact', lifetime: 0.11, size: 1.7, rotation: 10, colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: POP, render: sprite('flash', 2) }),
  em({ id: 'flash_mid', phase: 'impact', lifetime: 0.1, size: 1.4, rotation: 10, colorOverLifetime: bandsAt([[0, p[2], 1]]),
    sizeOverLifetime: POP, render: sprite('flash', 2) }),
  em({ id: 'flash', phase: 'impact', lifetime: 0.09, size: 0.95, rotation: 10, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: POP, render: sprite('flash', 2) }),
];
}

const emitters = build(BONE);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/bone',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(BONE) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.07 }] },
  rigView: 'elevated',
});
