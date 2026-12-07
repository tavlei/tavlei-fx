// weather/petals, toon (nature; idle): petals drifting and tumbling slowly across the whole view, the mood of a
// blossoming grove. Pale blossom petals (textures/toon/leaf.png: a pointed petal mask lit above the midrib and shaded
// below, two flat bands) ride one slow wind to the right and down; a lazy breeze swings each heading. Every petal
// tumbles: its size pulses as it turns edge-on and back (squash and stretch from the turn). Two tones: blush petals
// read on light ground, white petals on dark ground; the blossom white is the brightest value. Behind them a far
// layer of smaller, fainter petals drifts slower (depth); a few curled petals (crescents) flip as they fall, and rare
// soft green spores drift up. Small, sparse and soft, so it never hides gameplay (idle).
// Spread over a flat sheet facing the view (circle shape). Intro: the breeze starts. Loop: rates whose count per loop
// period is a whole number, every particle alike in colour and size curve, random start positions, so the loop has no
// seam. Outro: nothing new blows in; the last petals shrink and drift out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** The colours one look needs: blossom white (the brightest value), blush, shaded blush, spore green, spore shade. */
type Look = { white: string; blush: string; shade: string; spore: string; sporeShade: string };
/** Nature: blossom petals in low-saturation blush and white; spores from the nature ramp of taxonomy/element.yaml
 * (#0c2810 #2a6a22 #5ab83a #b4e68a #f0ffd8). */
const NATURE: Look = { white: '#fdf4ee', blush: '#e7b9c4', shade: '#c08494', spore: '#b4e68a', sporeShade: '#5ab83a' };
/** Tint fallback (neutral): greys held a step darker, so the pale petals still read on a light ground. */
const NEUTRAL: Look = { white: '#f4f4f8', blush: '#a4a6b0', shade: '#6e707c', spore: '#c4c6d0', sporeShade: '#8e909c' };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
const VOLUME = { type: 'circle' as const, radius: 1.25 };
/** A slow wind to the right and down: petals fall lazier than leaves. */
const WIND: [number, number, number] = [0.22, -0.16, 0];
const BREEZE = { strength: 0.09, frequency: 0.5, scrollSpeed: 0.4, octaves: 1 as const };
/** Scale pop in, then a slow tumble (the petal turns edge-on and back), shrink away (no pop out). */
const TUMBLE: [number, number][] = [[0, 0], [0.07, 1.2], [0.15, 1], [0.32, 0.6], [0.48, 1], [0.66, 0.6], [0.82, 1], [1, 0]];
/** The curled petals flip faster. */
const FLIP: [number, number][] = [[0, 0], [0.07, 1.2], [0.15, 1], [0.27, 0.45], [0.39, 1], [0.51, 0.45], [0.63, 1], [0.75, 0.45], [0.87, 0.95], [1, 0]];

/** A drifting layer; the loop copy and an intro copy (same look, emitted only in the intro). */
const drift = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render'>, rate: number, max: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, loop: true, maxParticles: max, lifetime: [2.4, 2.8] as [number, number], speed: 0,
    shape: VOLUME, space: 'world' as const, velocity: WIND, noise: BREEZE, sizeOverLifetime: TUMBLE, bursts: [], ...o,
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', rate, bursts: [{ time: 0, count: Math.round(rate * 1.6) }] },
    { ...base, id, phase: 'loop', rate },
  ];
};

/** A petal: the 2-band pointed mask along its heading, stretched a little by the breeze. */
const PETAL = { mode: 'stretched' as const, stretch: 0.25, texture: { file: 'textures/toon/leaf.png' }, blend: 'alpha' as const, intensity: 1 };

/** Every layer for one look (the neutral override reuses it). */
const layers = (L: Look): Emitter[] => [
    // Draw order: far petals, blush petals, white petals, curls, spores on top. Rates x 4 s loop period are whole numbers.
    // Far layer: smaller, fainter, slower petals behind the rest (depth).
    ...drift('far', {
      size: [0.08, 0.1], velocity: [0.15, -0.1, 0], noise: { ...BREEZE, strength: 0.05 },
      colorOverLifetime: bandsAt([[0, L.blush, 0.4]]), render: PETAL,
    }, 8, 32),
    // Near blush petals: they read on a light ground; a step darker late in life (the petal turning over).
    ...drift('petals_blush', {
      size: [0.13, 0.16], colorOverLifetime: bandsAt([[0, L.blush, 0.95], [0.6, L.shade, 0.95]]), render: PETAL,
    }, 4, 16),
    // Near white petals: the brightest value, they read on a dark ground; a step to blush late in life.
    ...drift('petals_cream', {
      size: [0.12, 0.15], colorOverLifetime: bandsAt([[0, L.white, 0.95], [0.6, L.blush, 0.95]]), render: PETAL,
    }, 4, 16),
    // Curled petals: crescents that flip (size pulse) as they tumble down.
    ...drift('curls', {
      size: [0.1, 0.12], rotation: [0, 360], sizeOverLifetime: FLIP, velocity: [0.2, -0.22, 0],
      colorOverLifetime: bandsAt([[0, L.blush, 0.85], [0.5, L.shade, 0.85]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 2, 8),
    // Spores: tiny pale-green dots rising slowly through the petals, rare (the nature accent).
    ...drift('spores', {
      size: [0.05, 0.06], velocity: [0.1, 0.1, 0], sizeOverLifetime: [[0, 0], [0.1, 1.2], [0.2, 1], [0.85, 1], [1, 0]],
      noise: { strength: 0.15, frequency: 1.2, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: bandsAt([[0, L.spore, 0.7], [0.6, L.sporeShade, 0.6]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 2, 8),
];
const grads = (L: Look) => Object.fromEntries(layers(L).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/petals',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 11,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: layers(NATURE),
});
