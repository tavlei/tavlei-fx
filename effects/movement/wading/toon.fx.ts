// movement/wading, toon, water: one stride through shallow water (two steps), the walker heading +X. A bow wave pushes
// in front of the legs as a flat pale crescent; each step kicks a white foam crown (the one near-white beat) and a few
// droplets that arc up and fall back; the water closes behind as ripple rings and flat foam bits drifting back (-X),
// so the wake trails the legs although the rig stands still. Basic tier: small, pale, never over the body. Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const WATER: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a short fade-out instead of a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const arc = (radius: number, width: number, deg: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1,
});
const flat = (texture: 'puff' | 'ring_hard') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order: -1 });
const sprite = (texture: 'puff' | 'disc') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

/** Step times (s): the stride's two footfalls. */
const STEPS = [0, 0.38];
const DUR = 1.3;
/** The water slides back past the legs at this speed (m/s). */
const DRIFT = -0.9;

const look = (p: Palette): Record<string, Gradient> => ({
  bow_back: bandsFade([[0, p[2], 1], [0.5, p[2], 0.85], [0.8, p[2], 0.6]]),
  bow: bandsFade([[0, p[4], 0.95], [0.35, p[3], 0.9], [0.8, p[3], 0.55]]),
  ripple: bandsFade([[0, p[3], 0.95], [0.2, p[2], 0.85], [0.55, p[2], 0.6]]),
  foam: bandsFade([[0, p[4], 0.9], [0.25, p[3], 0.85], [0.6, p[2], 0.6]]),
  crown_back: bandsAt([[0, p[2], 0.95], [0.5, p[2], 0.7]]),
  crown: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  drops: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[2], 0.8]]),
});

const bursts = (dt: number, count: number) => STEPS.map((s) => ({ time: s + dt, count }));
/** Steps alternate legs: left then right, 0.14 m apart across the stride. */
const legs = { type: 'sphere' as const, radius: 0.14 };

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    em({
      // Ripples: flat rings opened at each footfall, spreading as the water carries them back.
      id: 'ripple', phase: 'impact', lifetime: [0.7, 0.8], size: [0.55, 0.65], maxParticles: 6,
      bursts: [...bursts(0.02, 1), ...bursts(0.16, 1)], space: 'world', velocity: [DRIFT, 0, 0],
      colorOverLifetime: g.ripple!, sizeOverLifetime: [[0, 0.3], [0.15, 0.8], [1, 1.7]], render: flat('ring_hard'),
    }),
    em({
      // Residue: flat foam bits left on the surface, trailing back.
      id: 'foam', phase: 'impact', lifetime: [0.6, 0.8], size: [0.16, 0.24], maxParticles: 12, shape: legs,
      bursts: bursts(0.03, 4), space: 'world', speed: [0.1, 0.3], velocity: [DRIFT * 0.85, 0, 0], rotation: [0, 360],
      colorOverLifetime: g.foam!, sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 1], [1, 0.4]], render: flat('puff'),
    }),
    em({
      // Body: the bow wave, a flat crescent pushed ahead of the legs; it surges with each step.
      id: 'bow_back', phase: 'impact', lifetime: DUR - 0.2, size: 1.06, textureSheet: FLAT,
      colorOverLifetime: g.bow_back!, sizeOverLifetime: [[0, 0.4], [0.06, 1.12], [0.16, 0.95], [0.3, 1.1], [0.42, 0.95], [1, 0.85]],
      render: arc(0.32, 0.15, 150),
    }),
    em({
      id: 'bow', phase: 'impact', lifetime: DUR - 0.25, size: 1, textureSheet: FLAT,
      colorOverLifetime: g.bow!, sizeOverLifetime: [[0, 0.4], [0.06, 1.12], [0.16, 0.95], [0.3, 1.1], [0.42, 0.95], [1, 0.85]],
      render: arc(0.32, 0.09, 144),
    }),
    em({
      // Core: a white foam crown at each footfall, one fast pop.
      id: 'crown_back', phase: 'impact', lifetime: 0.3, size: 0.54, maxParticles: 2, bursts: bursts(0, 1), rotation: [0, 40],
      colorOverLifetime: g.crown_back!, sizeOverLifetime: [[0, 0.35], [0.2, 1.2], [0.5, 1], [1, 0]], render: sprite('puff'),
    }),
    em({
      id: 'crown', phase: 'impact', lifetime: 0.26, size: 0.4, maxParticles: 2, bursts: bursts(0, 1), rotation: [0, 40],
      colorOverLifetime: g.crown!, sizeOverLifetime: [[0, 0.35], [0.2, 1.2], [0.5, 1], [1, 0]], render: sprite('puff'),
    }),
    em({
      // Secondary: droplets kicked up and back off each step, stretched along their arc.
      id: 'drops', phase: 'impact', lifetime: [0.35, 0.45], size: [0.055, 0.075], maxParticles: 16, shape: { type: 'sphere', radius: 0.1 },
      bursts: bursts(0.01, 7), space: 'world', speed: [0.5, 0.9], velocity: [-0.9, 2.8, 0], gravity: 11,
      colorOverLifetime: g.drops!, sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.8, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/wading',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: DUR,
  seed: 5,
  phases: [
    { name: 'impact', start: 0, end: 0.42 },
    { name: 'dissipation', start: 0.42, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: grads(WATER) } },
  emitters: build(WATER),
  rigView: 'elevated',
});
