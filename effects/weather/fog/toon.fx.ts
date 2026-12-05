// weather/fog, toon (neutral; idle): fog over the whole view, a mood loop that keeps the middle of the playfield
// clear. Five long strips at fixed heights (two above the eye line, three below) run past both frame edges: each is a
// crescent with a lobed `puff` edge lying behind the source, tilted up or down, so from the camera it reads as a flat
// layer, thick in the middle and curving gently toward the view at its ends. Each strip is banded hard: a thin dark
// outline, the mid-slate body and, on the high strips, a light crest along the top; back strips are fainter. Strips
// slide sideways at their own speeds and swell gently on their own beats; small near-white dew glints pop among them
// (the brightest, rarest value). No dark shapes inside the fog. Intro: a tiny prewarm (each strip is there at once) so
// the first frame matches the last. Outro: after the last preview frame the strips go.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral as a faint cool slate (orchestrator ruling, b018 round 2), dark to light. */
const N = ['#222a36', '#5f6b7d', '#828d9e', '#a6b0c0', '#f2f6fb'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.05;
const LOOP_END = 5.0;
const END = 5.2;

type Rot = [[number, number], [number, number], [number, number]];

const P = LOOP_END - INTRO;

/** One crescent of a strip: lying behind the source (arc centred on -z, y spin 90) at `radius`, tilted up or down by
 * `tilt` (fixed, so the strip's bands line up), seen from the camera as a long low strip whose ends curve toward the
 * view and run past both frame edges. `puff` over it gives lobed edges. Filled at once by the intro, then held by one
 * loop particle per period (a hair longer, so the hand-over is invisible); it slides sideways and swells gently. */
const crescent = (id: string, o: { tilt: number; radius: number; width: number; drift: number; color: string; a: number; swell: Curve }): Emitter[] => {
  const base = {
    anchor: 'source' as const, space: 'world' as const, shape: { type: 'point' as const }, speed: 0, size: 1,
    rotation3d: [[o.tilt, o.tilt], [90, 90], [0, 0]] as Rot, velocity: [o.drift, 0, 0] as [number, number, number],
    sizeOverLifetime: o.swell, colorOverLifetime: bandsAt([[0, o.color, o.a]]),
    render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: o.radius, width: o.width, arc: 150, segments: 64 }, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: INTRO + 0.02 },
    { ...base, id, phase: 'loop', loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: P + 0.02 },
  ];
};

/** A fog strip in hard bands: a thin dark outline (a hair wider all round), the mid body, and (on the high strips) a
 * light crest along the top. `a` scales the strip's alpha (back strips fainter). Each strip slides at its
 * own speed and swells on its own beat (a small scale change only: a crescent scales round the source). */
const strip = (id: string, o: { tilt: number; radius: number; width: number; drift: number; a: number; swell: Curve }): Emitter[] => [
  ...crescent(`${id}_outline`, { ...o, radius: o.radius + 0.06, width: o.width + 0.14, color: N[0], a: 0.75 * o.a }),
  ...crescent(`${id}_body`, { ...o, color: N[1], a: 0.7 * o.a }),
  // The light crest rides the far edge, the strip's top on screen, only on strips that tilt up (above the eye line);
  // the low strips tilt down and show their mid body under the outline.
  ...(o.tilt > 0 ? crescent(`${id}_crest`, { ...o, width: o.width * 0.38, color: N[3], a: 0.85 * o.a }) : []),
];
const SWELL_A: Curve = [[0, 1], [0.25, 1.025], [0.5, 1], [0.75, 1.025], [1, 1]];
const SWELL_B: Curve = [[0, 1.02], [0.33, 1], [0.66, 1.02], [1, 1.02]];

// Draw order (one order, back to front): the far strips (fainter) first, then the near ones, then the dew glints.
const emitters: Emitter[] = [
  ...strip('top', { tilt: 30, radius: 5.6, width: 2.6, drift: -0.05, a: 0.6, swell: SWELL_B }),
  ...strip('high', { tilt: 16, radius: 5.0, width: 2.3, drift: 0.09, a: 0.7, swell: SWELL_A }),
  ...strip('lower', { tilt: -13, radius: 5.2, width: 2.3, drift: -0.12, a: 0.8, swell: SWELL_B }),
  ...strip('low', { tilt: -25, radius: 4.8, width: 2.3, drift: 0.08, a: 0.85, swell: SWELL_A }),
  ...strip('ground', { tilt: -38, radius: 4.4, width: 2.2, drift: -0.15, a: 0.9, swell: SWELL_B }),
  {
    // Dew glints: small near-white stars that pop on the strips, the brightest and rarest value.
    id: 'glints', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 4, bursts: [{ time: 0, count: 2 }], maxParticles: 5,
    lifetime: [0.5, 0.6], speed: 0, size: [0.12, 0.16], shape: { type: 'circle', radius: 2.2 }, rotation: [-15, 15],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.3], [0.3, 1], [0.8, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.45, N[3], 1], [0.8, N[2], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'weather/fog',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
