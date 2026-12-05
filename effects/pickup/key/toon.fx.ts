// pickup/key, toon (neutral): marks a key to collect and confirms the collection. Its read is tall and narrow, not a
// round token. Loop (idle): a tall six-ray glint (long arm vertical) in three value bands (dark outline, light body, pale
// warm-cream heart) that dips, scale-pops and settles on a steady beat (every 0.8 s); light dashes with a dark back
// band rise above the key like a beacon; small warm-cream stars pop on and off around it between beats. Proc (collect):
// a big six-ray flash with a dark outline (the hottest, largest frame), a dark-backed light streak that zips straight up
// and squashes as it slows, crescent swooshes that spin out and step down, and short sparks. Element neutral: value bands
// of the neutral ramp; the only hue is a pale warm accent on the glint heart and the twinkles (a secondary accent, per the
// toon guide), chosen by Claude to give the grey key a brass hint, not set by the owner. Numbers are art, tuned by eye.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Pale warm accent (brass-cream), secondary layers only. */
const WARM = '#f6e4b4';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

const LOOP_END = 1.6;
/** Glint beat: one per 0.8 s. Each glint dips (anticipation), pops past its size, settles and shrinks into the next. */
const BEAT = 0.8;
const GLINT_POP: [number, number][] = [[0, 0.6], [0.07, 0.45], [0.16, 1.35], [0.28, 0.95], [0.8, 0.9], [1, 0.6]];
const ZIP_SIZE: [number, number][] = [[0, 0.8], [0.7, 1], [0.85, 1.35], [1, 0]];
const FLASH_POP: [number, number][] = [[0, 0.5], [0.3, 1.2], [1, 0.6]];

export default defineEffect({
  id: 'pickup/key',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'mobile' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters: [
    // Beacon: dashes rising above the key. A dark back dash under a light one, so they read on both backgrounds.
    em({
      id: 'beacon_back', phase: 'loop', loop: true, maxParticles: 6, lifetime: 0.8, size: 0.16, rate: 5,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: bandsAt([[0, N[1], 0], [0.1, N[1], 1], [0.75, N[1], 0.6]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1], [0.75, 1], [1, 0]],
      render: { mode: 'stretched', stretch: 0.5, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'beacon', phase: 'loop', loop: true, maxParticles: 6, lifetime: 0.8, size: 0.1, rate: 5,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: bandsAt([[0, N[4], 0], [0.1, N[4], 1], [0.4, N[3], 1], [0.75, N[2], 0.8]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1], [0.75, 1], [1, 0]],
      render: { mode: 'stretched', stretch: 0.42, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Glint outline: the darkest band, clearly larger, so the six-ray shape reads on light ground.
    em({
      id: 'glint_back', phase: 'loop', loop: true, maxParticles: 3, lifetime: BEAT, size: 1.3, rate: 1 / BEAT, rotation: 90,
      colorOverLifetime: bandsAt([[0, N[0], 1]]),
      sizeOverLifetime: GLINT_POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    // Glint body: white on the pop, stepping to light grey as it settles.
    em({
      id: 'glint', phase: 'loop', loop: true, maxParticles: 3, lifetime: BEAT, size: 1.0, rate: 1 / BEAT, rotation: 90,
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.12, N[4], 1], [0.35, N[3], 1]]),
      sizeOverLifetime: GLINT_POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    // Glint heart: a small warm-cream four-point star in the middle, popping with the beat.
    em({
      id: 'heart', phase: 'loop', loop: true, maxParticles: 3, lifetime: BEAT, size: 0.3, rate: 1 / BEAT,
      colorOverLifetime: bandsAt([[0, WARM, 1]]),
      sizeOverLifetime: GLINT_POP,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    // Twinkles: warm-cream stars that pop on and off around the key between the beats.
    em({
      id: 'twinkles', phase: 'loop', loop: true, maxParticles: 6, lifetime: [0.3, 0.38], size: [0.17, 0.23], rate: 5,
      bursts: [{ time: 0.4, count: 1 }], shape: { type: 'sphere', radius: 0.42 }, rotation: [-10, 10],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.3, WARM, 1], [0.7, N[2], 1]]),
      sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.45, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    // Collect: the key's light zips straight up (long while fast), squashes as it slows and pops away.
    em({
      id: 'zip_back', phase: 'proc', lifetime: 0.34, size: 0.42, space: 'world', velocity: [0, 5.5, 0], gravity: 15,
      bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, N[1], 1], [0.6, N[0], 1]]),
      sizeOverLifetime: ZIP_SIZE,
      render: { mode: 'stretched', stretch: 0.13, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'zip', phase: 'proc', lifetime: 0.34, size: 0.24, space: 'world', velocity: [0, 5.5, 0], gravity: 15,
      bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.6, N[3], 1]]),
      sizeOverLifetime: ZIP_SIZE,
      render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Collect: crescent swooshes spin out to the sides and step down in value.
    em({
      id: 'swooshes', phase: 'proc', maxParticles: 6, lifetime: [0.36, 0.44], size: [0.42, 0.5], speed: [2.0, 2.5],
      bursts: [{ time: 0.03, count: 6 }], shape: { type: 'circle', radius: 0.15 }, space: 'local', rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.3, N[3], 1], [0.6, N[2], 1], [0.85, N[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.6, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    // Collect: short sparks spray up and out, falling a little.
    em({
      id: 'sparks', phase: 'proc', maxParticles: 12, lifetime: [0.3, 0.42], size: [0.07, 0.09], speed: [3, 4],
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'cone', angle: 60, radius: 0.05 }, space: 'world', gravity: 6,
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.35, WARM, 1], [0.7, N[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Collect: a big six-ray flash for a couple of frames, the hottest and largest moment, on top (dark outline band,
    // then the white flash).
    em({
      id: 'flash_back', phase: 'proc', lifetime: 0.14, size: 2.5, rotation: 90,
      colorOverLifetime: bandsAt([[0, N[0], 1]]),
      sizeOverLifetime: FLASH_POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash', phase: 'proc', lifetime: 0.14, size: 2.05, rotation: 90,
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.6, N[3], 1]]),
      sizeOverLifetime: FLASH_POP,
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'flash_heart', phase: 'proc', lifetime: 0.14, size: 0.6,
      colorOverLifetime: bandsAt([[0, WARM, 1]]),
      sizeOverLifetime: FLASH_POP,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ],
});
