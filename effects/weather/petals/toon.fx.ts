// weather/petals, toon (nature; idle): petals drifting and tumbling slowly across the whole view, the mood of a
// blossoming grove. Blossom petals (textures/toon/leaf.png: a pointed petal mask lit above the midrib and shaded
// below, two flat bands) ride one slow wind to the right and down; a lazy breeze swings each heading. Every petal
// tumbles: its size pulses as it turns edge-on and back (squash and stretch from the turn). Two tones: blush petals
// read on a light ground, white petals on a dark ground; the blossom white is the brightest value. Behind them a far
// layer of smaller, shaded petals drifts slower and a rare big petal sweeps past in front (depth);
// curled petals (crescents) flip as they fall. Few and spread
// out, so it never hides gameplay (idle).
// Spread over a flat sheet facing the view (circle shape). A seed burst at t = 0 fills the view as if the loop had
// been running, so the first frames are as dense as the loop. Loop: rates whose count per loop period is a whole
// number, every particle alike in colour and size curve, random start positions, so the loop has no seam. Outro:
// nothing new blows in; the last petals shrink and drift out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** The colours one look needs: blossom white (the brightest value), blush, shaded blush. */
type Look = { white: string; blush: string; shade: string };
/** Nature: blossom petals in low-saturation blush and white (the petals flavour of the nature element). */
const NATURE: Look = { white: '#fdf4ee', blush: '#e7b9c4', shade: '#c08494' };
/** Tint fallback (neutral): greys held a step darker, so the pale petals still read on a light ground. */
const NEUTRAL: Look = { white: '#f4f4f8', blush: '#a4a6b0', shade: '#6e707c' };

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
const VOLUME = { type: 'circle' as const, radius: 1.7 };
/** A slow wind to the right and down: petals fall lazier than leaves. */
const WIND: [number, number, number] = [0.22, -0.16, 0];
const BREEZE = { strength: 0.09, frequency: 0.5, scrollSpeed: 0.4, octaves: 1 as const };
/** Scale pop in, then a slow tumble (the petal turns edge-on and back), shrink away over several frames. */
const TUMBLE: [number, number][] = [[0, 0], [0.07, 1.2], [0.15, 1], [0.32, 0.6], [0.48, 1], [0.66, 0.6], [0.82, 1], [1, 0]];
/** Seed petals are already mid-flight at t = 0: they start near full size, then tumble and shrink away like the rest. */
/** Curled petals flip faster. */
const FLIP: [number, number][] = [[0, 0], [0.07, 1.2], [0.15, 1], [0.27, 0.5], [0.39, 1], [0.51, 0.5], [0.63, 1], [0.75, 0.5], [0.87, 0.95], [1, 0]];
const SEEDED: [number, number][] = [[0, 0.9], [0.05, 1], [0.3, 0.6], [0.5, 1], [0.72, 0.6], [0.88, 1], [1, 0]];

/** A drifting layer: a seed burst, the intro copy and the loop copy (same look).
 * The seed puts the steady count (rate x mean life) in at t = 0, spread over the whole area, with lifetimes spread
 * from short to full (the remaining life of particles at steady-state ages); with the intro rate on top, the count
 * stays near the steady count through the intro, so the first frames match the loop (no density pop). */
const drift = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render'>, rate: number, max: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, loop: true, maxParticles: max, lifetime: [2.4, 2.8] as [number, number], speed: 0,
    shape: VOLUME, space: 'world' as const, velocity: WIND, noise: BREEZE, sizeOverLifetime: TUMBLE, bursts: [], ...o,
  };
  const life = base.lifetime as [number, number];
  return [
    {
      ...base, id: `${id}_seed`, phase: 'intro', loop: false, rate: 0, lifetime: [0.3, life[1]], sizeOverLifetime: SEEDED,
      bursts: [{ time: 0, count: Math.round((rate * (life[0] + life[1])) / 2) }],
    },
    { ...base, id: `${id}_in`, phase: 'intro', rate },
    { ...base, id, phase: 'loop', rate },
  ];
};

/** A petal: the 2-band pointed mask along its heading, stretched a little by the breeze. */
const PETAL = { mode: 'stretched' as const, stretch: 0.25, texture: { file: 'textures/toon/leaf.png' }, blend: 'alpha' as const, intensity: 1 };

/** Every layer for one look (the neutral override reuses it). */
const layers = (L: Look): Emitter[] => [
  // Draw order: far petals, blush petals, white petals, curls, a few big foreground petals on top.
  // Rates x 4 s loop period are whole numbers.
  // Far layer: smaller, slower petals behind the rest (depth), in the shaded blush so they read on a light ground.
  ...drift('far', {
    size: [0.15, 0.18], velocity: [0.15, -0.1, 0], noise: { ...BREEZE, strength: 0.05 },
    colorOverLifetime: bandsAt([[0, L.shade, 0.6]]), render: PETAL,
  }, 5, 24),
  // Near blush petals: they read on a light ground; a step darker late in life (the petal turning over).
  ...drift('petals_blush', {
    size: [0.26, 0.31], colorOverLifetime: bandsAt([[0, L.blush, 1], [0.55, L.shade, 1]]), render: PETAL,
  }, 3, 16),
  // Near white petals: the brightest value, they read on a dark ground; a step to blush late in life.
  ...drift('petals_white', {
    size: [0.24, 0.29], colorOverLifetime: bandsAt([[0, L.white, 1], [0.5, L.blush, 1]]), render: PETAL,
  }, 3, 16),
  // Curled petals: bold blush crescents that flip (size pulse) as they tumble down, a different shape in the mix.
  ...drift('curls', {
    size: [0.2, 0.24], lifetime: [1.6, 1.8], rotation: [0, 360], sizeOverLifetime: FLIP, velocity: [0.32, -0.3, 0],
    colorOverLifetime: bandsAt([[0, L.blush, 1], [0.5, L.shade, 1]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }, 2, 10),
  // Foreground: a rare big petal sweeping past close to the view, faster (depth).
  ...drift('fore', {
    size: [0.42, 0.48], lifetime: [1.8, 2.0], velocity: [0.34, -0.22, 0],
    colorOverLifetime: bandsAt([[0, L.blush, 1], [0.5, L.shade, 1]]), render: PETAL,
  }, 1, 6),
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
