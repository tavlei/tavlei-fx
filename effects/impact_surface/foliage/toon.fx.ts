// impact_surface/foliage, toon (nature): a shot tears through a bush. Impact: a pale outlined puff of green pops at the
// hit (the brightest thing in frames 1-2) over a quick lobed green dust puff, and torn bits fly out. Leaf bits (the
// two-band leaf mask) and short brown twigs are thrown up; the twigs drop fast, the leaves hang and flutter down
// slowly, flipping (the size pulses as each turns edge-on) and swinging on a soft breeze. Linger: the dust puff shrinks
// away (it keeps colour and outline), the leaves keep fluttering. Dissipation: the leaves settle and shrink away last.
// Greens on the nature ramp's hues, toned down for the basic tier; twigs in one brown accent. Elevated view. Numbers
// are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Leaf greens on the nature ramp's hues (taxonomy/element.yaml nature), less saturated: shadow, deep, leaf, lit, pale. */
const LEAF: Palette = ['#142a14', '#35602a', '#5f9a45', '#a8d48a', '#eef8d8'];
/** Twig bark accent: dark wood and its lit side. */
const TWIG: readonly [string, string] = ['#6a4a2c', '#a8845a'];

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
const LUMP = { file: 'textures/toon/frost_puff.png' } as const;
const lump = (order?: number) => ({ mode: 'billboard' as const, texture: LUMP, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** Leaf bit: the two-band leaf mask (lit above the midrib, shaded below), tumbling at a random angle. */
const leaf = { mode: 'billboard' as const, texture: { file: 'textures/toon/leaf.png' }, blend: 'alpha' as const, intensity: 1 };
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** Leaves settle flat: no bounce. */
const settle = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 };
/** A leaf flipping as it flutters: pop in, then the size pulses as it turns edge-on and back, then shrinks away. */
const FLIP: [number, number][] = [[0, 0.3], [0.06, 1.25], [0.14, 1], [0.27, 0.5], [0.4, 1], [0.53, 0.5], [0.66, 1], [0.8, 0.95], [1, 0]];
/** A soft breeze that swings the falling leaves. */
const BREEZE = { strength: 0.25, frequency: 0.8, scrollSpeed: 0.6, octaves: 1 as const };

function build(p: Palette, t: readonly [string, string]): Emitter[] {
  return [
    // Dust puff: a quick lobed green puff at the hit; it shrinks away keeping its colour and outline.
    em({ id: 'puff', phase: 'impact', lifetime: [0.6, 1.0], size: [0.72, 0.9], speed: [0.4, 0.8], maxParticles: 7,
      bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.5, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [0.45, 0.8], [0.65, 0.55], [0.85, 0.28], [1, 0]], render: lump() }),
    // Twigs: short brown sticks thrown up; they drop fast and lie, then shrink away.
    em({ id: 'twigs', phase: 'impact', lifetime: [0.55, 0.7], size: [0.26, 0.32], speed: [1.0, 1.8], maxParticles: 6,
      bursts: [{ time: 0.01, count: 5 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 3.6, 0], gravity: 12,
      colorOverLifetime: bandsAt([[0, t[1], 1], [0.5, t[0], 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]], render: streak(0.1) }),
    // Leaves, deep green: thrown up, then hang and flutter down on the breeze, flipping; they settle and shrink away.
    em({ id: 'leaves_deep', phase: 'impact', lifetime: [1.3, 1.5], size: [0.34, 0.42], speed: [0.6, 1.1], maxParticles: 7,
      bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.6, 0], gravity: 5.2, rotation: [0, 360],
      noise: BREEZE, collision: settle,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: FLIP, render: leaf }),
    // Leaves, lit green: a few lighter leaves among them, turning a step darker late (the leaf turning over).
    em({ id: 'leaves_lit', phase: 'impact', lifetime: [1.25, 1.45], size: [0.32, 0.4], speed: [0.5, 1.0], maxParticles: 6,
      bursts: [{ time: 0.03, count: 5 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.9, 0], gravity: 5.4, rotation: [0, 360],
      noise: BREEZE, collision: settle,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.6, p[2], 1]]), sizeOverLifetime: FLIP, render: leaf }),
    // Torn bits: small leaf scraps thrown wider; they flutter down a little faster.
    em({ id: 'bits', phase: 'impact', lifetime: [0.8, 1.0], size: [0.16, 0.2], speed: [0.9, 1.5], maxParticles: 8,
      bursts: [{ time: 0.01, count: 7 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 2.4, 0], gravity: 7, rotation: [0, 360],
      noise: BREEZE, collision: settle,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: FLIP, render: leaf }),
    // Burst: a pale outlined puff of green pops at the hit for two frames: the brightest thing on screen.
    em({ id: 'burst', phase: 'impact', lifetime: [0.12, 0.14], size: [0.65, 0.8], speed: [0.3, 0.6], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.8, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]], render: lump(1) }),
  ];
}

const emitters = build(LEAF, TWIG);

export default defineEffect({
  id: 'impact_surface/foliage',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.01, frequency: 25, seconds: 0.06 }] },
  rigView: 'elevated',
});
