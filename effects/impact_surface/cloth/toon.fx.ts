// impact_surface/cloth, toon (physical): a shot tears through fabric. Impact: no sparks; a soft pale lint puff pops
// at the hit for two frames (the brightest beat) and a low cluster of outlined lint puffs blooms, hangs and shrinks
// away. Torn scraps of fabric (flat squares) are knocked up only a little, then hang and flutter down slowly on a soft
// breeze, flipping (the size pulses as each turns edge-on and the face swaps front/back colour), settle and shrink out.
// One bigger torn flap flips up and sways down last. Loose fibres: small curled threads drift and tumble down slowly.
// Own muted rose-red fabric ramp (low saturation for the basic tier); every band has its own value. Elevated view.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Fabric, dark to light: seam shadow, dyed back face, dyed front face, faded weave, lint white. */
const FABRIC: Palette = ['#2c1c24', '#6a3442', '#a65a62', '#dca29c', '#f8e8e0'];
/** Neutral tint: a cool slate ramp (pure grey reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#b4c4d8', '#eef3f8'];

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
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Outlined lobed lump (dark outline, mid band, light body baked in; the gradient tints it). */
const lump = (order?: number) => ({ mode: 'billboard' as const, texture: { file: 'textures/toon/frost_puff.png' }, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** Fabric: a flat solid patch, tinted by the gradient (front / back face). */
const WEAVE = { file: 'textures/toon/solid.png' } as const;
/** Torn strip of fabric: a flat band that hangs along its fall and swings with it. */
const tatter = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: WEAVE, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** Torn flap: a flat patch turned at a random angle. */
const patch = (order?: number) => ({ mode: 'billboard' as const, texture: WEAVE, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const curl = { mode: 'billboard' as const, texture: 'crescent' as const, blend: 'alpha' as const, intensity: 1 };
/** Fabric settles flat: no bounce. */
const settle = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 };
/** A scrap flipping as it flutters: pop in, then the size pulses as it turns edge-on and back, then shrinks away. */
const FLIP: [number, number][] = [[0, 0.3], [0.06, 1.2], [0.12, 1], [0.24, 0.45], [0.36, 1], [0.5, 0.45], [0.64, 1], [0.8, 0.95], [1, 0]];
/** Front / back faces swap at each edge-on beat of FLIP. */
const flipFaces = (p: Palette, front: string, back: string): Gradient => bandsAt([[0, p[3], 1], [0.08, front, 1], [0.24, back, 1], [0.5, front, 1]]);
const BREEZE = { strength: 0.3, frequency: 0.7, scrollSpeed: 0.5, octaves: 1 as const };
const PUFF: [number, number][] = [[0, 0.3], [0.12, 1.1], [0.22, 1], [0.5, 0.95], [0.75, 0.55], [1, 0]];

function build(p: Palette): Emitter[] {
return [
  // Lint puffs: a low cluster of outlined pale puffs; they hang and shrink away keeping colour and outline.
  em({ id: 'lint', phase: 'impact', lifetime: [0.7, 0.9], size: [0.62, 0.78], speed: [0.5, 0.9], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.45, 0], gravity: 0.3, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1]]), sizeOverLifetime: PUFF, render: lump() }),
  // Fibres: small curled threads drifting and tumbling down slowly.
  em({ id: 'fibres', phase: 'impact', lifetime: [1.0, 1.3], size: [0.13, 0.17], speed: [0.6, 1.2], maxParticles: 8,
    bursts: [{ time: 0.02, count: 7 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.8, 0], gravity: 3, rotation: [0, 360],
    noise: BREEZE, collision: settle, colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.08, 1.15], [0.16, 1], [0.85, 1], [1, 0]], render: curl }),
  // Scraps: small torn squares knocked up a little; they hang and flutter down, flipping front / back.
  em({ id: 'scraps', phase: 'impact', lifetime: [1.3, 1.5], size: [0.17, 0.21], speed: [0.8, 1.3], maxParticles: 8,
    bursts: [{ time: 0.01, count: 7 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.0, 0], gravity: 2.8,
    noise: BREEZE, collision: settle, colorOverLifetime: flipFaces(p, p[2], p[1]), sizeOverLifetime: FLIP, render: tatter(0.09, 1) }),
  // Flap: one bigger torn piece flips up and sways down last.
  em({ id: 'flap', phase: 'impact', lifetime: 1.5, size: 0.36, speed: 0.3, maxParticles: 1,
    bursts: [{ time: 0.05, count: 1 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0.3, 2.0, 0.1], gravity: 3.4, rotation: 25,
    noise: BREEZE, collision: settle, colorOverLifetime: flipFaces(p, p[2], p[1]), sizeOverLifetime: FLIP, render: patch(1) }),
  // Pop: a soft pale outlined puff at the hit, two frames, the brightest thing on screen. No hard sparks.
  em({ id: 'pop', phase: 'impact', lifetime: [0.12, 0.14], size: [0.7, 0.85], speed: [0.3, 0.6], maxParticles: 3,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.6, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]], render: lump(2) }),
];
}

const emitters = build(FABRIC);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/cloth',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(FABRIC) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.008, frequency: 25, seconds: 0.05 }] },
  rigView: 'elevated',
});
