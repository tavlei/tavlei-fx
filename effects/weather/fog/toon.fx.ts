// weather/fog, toon (neutral; idle): fog over the whole view, a mood loop that never hides the playfield. Long
// low-alpha strips at many heights run past both frame edges: each is a crescent with a lobed `puff` edge lying behind
// the source, tilted up or down, so from the camera it reads as a flat layer, thick in the middle, curving gently
// toward the view at its ends. Two layers: light-slate strips in the upper view drifting left, mid-slate strips in the
// lower view drifting right; where strips overlap their low alpha stacks into harder, darker bands. No dark outline
// and no dark shapes inside the fog. Each strip fades in and out in alpha steps; staggered lifetimes keep the count
// steady. Intro: a tiny prewarm burst (strips at full alpha, lifetimes spread) so the first frame matches the last.
// Outro: after the last preview frame, nothing new comes and the strips step out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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

/** A fog strip: a crescent (thick in the middle, tapering to points at both ends) lying behind the source, its arc
 * centred on -z (y spin 90) at `radius`, tilted up or down by `tilt`; seen from the camera it is a long low strip whose
 * ends curve toward the view and run past both frame edges. */
const layer = (id: string, o: { radius: number; width: number; arc: number; tilt: [number, number]; spread: number; color: string; a: number; rate: number; count: number; max: number; life: [number, number]; drift: number }): Emitter[] => {
  const rot: Rot = [o.tilt, [90, 90], [0, 0]];
  const base = {
    anchor: 'source' as const, space: 'world' as const, shape: { type: 'circle' as const, radius: o.spread }, speed: 0,
    size: 1, rotation3d: rot, velocity: [o.drift, 0.02, 0] as [number, number, number],
    render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: o.radius, width: o.width, arc: o.arc, segments: 64 }, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
  };
  const fade = (a: number) => bandsAt([[0, o.color, a * 0.5], [0.12, o.color, a], [0.8, o.color, a * 0.5], [0.92, o.color, 0]]);
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: o.count }], maxParticles: o.count,
      lifetime: [o.life[0] * 0.25, o.life[1]], colorOverLifetime: bandsAt([[0, o.color, o.a], [0.78, o.color, o.a * 0.5], [0.9, o.color, 0]]) },
    { ...base, id, phase: 'loop', loop: true, rate: o.rate, bursts: [], maxParticles: o.max, lifetime: o.life, colorOverLifetime: fade(o.a) },
  ];
};

const emitters: Emitter[] = [
  ...layer('fog_low', { radius: 5, width: 2.2, arc: 150, tilt: [-34, -16], spread: 1.4, color: N[1], a: 0.28, rate: 1.4, count: 5, max: 7, life: [3.2, 3.8], drift: 0.08 }),
  ...layer('fog_high', { radius: 5, width: 2.2, arc: 150, tilt: [16, 34], spread: 1.4, color: N[2], a: 0.3, rate: 1.4, count: 5, max: 7, life: [3.2, 3.8], drift: -0.06 }),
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
