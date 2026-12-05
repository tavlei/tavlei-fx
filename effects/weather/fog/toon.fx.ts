// weather/fog, toon (neutral; idle): fog over the whole view, a calm mood loop that keeps the middle of the
// playfield clear. Five long strips at fixed heights run past both frame edges: each is a crescent with a lobed `puff`
// edge lying behind the source, tilted up or down, so from the camera it reads as a flat layer, thick in the middle and
// curving gently toward the view at its ends. Value range from low to high: the three low strips are mid slate in a
// dark outline band, the two high strips light slate in the same outline, and a few thin near-white wisps drift over
// them as the focus (the brightest value). No dark shapes inside the fog. Timing: everything slow and continuous: the
// strips slide at their own speeds and swell gently, the wisps fade in and out in alpha steps over about 3 s; nothing
// pops. Intro: a tiny prewarm so the first frame matches the last. Outro: after the last preview frame.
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

/** A fog strip in hard bands: a thin dark outline (a hair wider all round) round the body. `body` is mid slate for
 * the low strips, light slate for the high ones; `a` scales the strip's alpha (back strips fainter). Each strip slides
 * slowly at its own speed and swells on its own beat (a small scale change only: a crescent scales round the source). */
const strip = (id: string, o: { tilt: number; radius: number; width: number; drift: number; a: number; body: string; swell: Curve }): Emitter[] => [
  ...crescent(`${id}_outline`, { ...o, radius: o.radius + 0.14, width: o.width + 0.34, color: N[0], a: 0.85 * o.a }),
  ...crescent(`${id}_body`, { ...o, color: o.body, a: 0.75 * o.a }),
];
const SWELL_A: Curve = [[0, 1], [0.25, 1.02], [0.5, 1], [0.75, 1.02], [1, 1]];
const SWELL_B: Curve = [[0, 1.015], [0.33, 1], [0.66, 1.015], [1, 1.015]];

/** Wisps: short thin near-white crescents drifting across the strips, the focus and the brightest value. Each fades
 * in and out in alpha steps over a long life (no pop); a random spin round y places it left or right, a random tilt
 * puts it on a high or low strip. The intro copy prewarms them (already at full alpha, lifetimes spread), so the first
 * frame matches the last. */
const WISP_LIFE: [number, number] = [2.8, 3.4];
const wisps = (id: string, tilt: [number, number], drift: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, space: 'world' as const, shape: { type: 'point' as const }, speed: 0, size: 1,
    rotation3d: [tilt, [72, 108], [0, 0]] as Rot, velocity: [drift, 0, 0] as [number, number, number],
    render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: 5.0, width: 0.9, arc: 40, segments: 32 }, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: 1 },
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 2 }], maxParticles: 2,
      lifetime: [WISP_LIFE[0] * 0.45, WISP_LIFE[1]], colorOverLifetime: bandsAt([[0, N[4], 0.9], [0.62, N[4], 0.45], [0.84, N[4], 0.2], [0.94, N[4], 0]]) },
    { ...base, id, phase: 'loop', loop: true, rate: 0.7, bursts: [], maxParticles: 4, lifetime: WISP_LIFE,
      colorOverLifetime: bandsAt([[0, N[4], 0.2], [0.18, N[4], 0.5], [0.34, N[4], 0.9], [0.72, N[4], 0.4]]) },
  ];
};

// Draw order (one order, back to front): the far strips (fainter) first, then the near ones, then the wisps.
const emitters: Emitter[] = [
  ...strip('top', { tilt: 30, radius: 5.6, width: 2.6, drift: -0.03, a: 0.65, body: N[3], swell: SWELL_B }),
  ...strip('high', { tilt: 16, radius: 5.0, width: 2.3, drift: 0.05, a: 0.75, body: N[3], swell: SWELL_A }),
  ...strip('lower', { tilt: -13, radius: 5.2, width: 2.3, drift: -0.06, a: 0.8, body: N[1], swell: SWELL_B }),
  ...strip('low', { tilt: -25, radius: 4.8, width: 2.3, drift: 0.04, a: 0.85, body: N[1], swell: SWELL_A }),
  ...strip('ground', { tilt: -38, radius: 4.4, width: 2.2, drift: -0.07, a: 0.9, body: N[1], swell: SWELL_B }),
  ...wisps('wisps_high', [14, 30], 0.06),
  ...wisps('wisps_low', [-36, -12], -0.05),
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
