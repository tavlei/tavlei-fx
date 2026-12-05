// movement/swim, toon, water: one freestyle stroke at the surface, seen from the side rig. A couple of bubbles escape
// first, then the arm's stroke sweeps forward as a tapered arch of water, a white foam crown pops at the hand entry,
// droplets shed off the arch and fall forward, a thin ripple runs out across the surface and the bubbles keep rising
// and popping after the foam is gone. Basic tier: small, pale, never over the body. Numbers are art, tuned by eye on the
// factory renders; none is a target.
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
const sprite = (texture: 'disc' | 'puff' | 'ring_hard') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

const look = (p: Palette): Record<string, Gradient> => ({
  wake_l: wakeLook(p),
  foam: bandsAt([[0, p[4], 0.8], [0.3, p[3], 0.6], [0.65, p[3], 0.35], [0.85, p[3], 0.15]]),
  crown_back: bandsAt([[0, p[2], 0.95], [0.5, p[2], 0.7]]),
  crown: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  drops: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.55, p[2], 0.9], [0.8, p[2], 0.6]]),
  stroke_back: bandsAt([[0, p[2], 0.95], [0.45, p[2], 0.7], [0.75, p[2], 0.3]]),
  stroke: bandsAt([[0, p[4], 1], [0.3, p[3], 0.95], [0.65, p[3], 0.5]]),
  bubbles: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.8, p[2], 0.6]]),
});
function wakeLook(p: Palette): Gradient {
  // Mid blue in the outro so it still reads on a light ground; fades out over the last ~3 frames.
  return bandsFade([[0, p[4], 0.95], [0.15, p[3], 0.9], [0.35, p[2], 0.7], [0.55, p[2], 0.6]]);
}

/** Slap time (s). */
const S = 0.12;

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  const wake = (id: string, delay: number, k: number): Emitter => em({
    id, phase: 'impact', lifetime: 0.8 * k, size: k, textureSheet: FLAT, bursts: [{ time: delay, count: 1 }],
    colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 0.35], [0.15, 1], [1, 1.8]],
    render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: 0.45, outer: 0.5, segments: 48 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
  });
  return [
    // Ripple: a thin flat ring runs out across the surface.
    wake('wake_l', 0, 1),
    em({
      // Residue: pale flat foam left on the surface.
      id: 'foam', phase: 'impact', lifetime: [0.75, 0.85], size: [0.26, 0.34], maxParticles: 4, bursts: [{ time: 0.03, count: 3 }],
      space: 'world', speed: [0.25, 0.45], rotation: [0, 360], colorOverLifetime: g.foam!,
      sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.5]], render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      // Core: the foam crown at the hand entry, one fast pop.
      id: 'crown_back', phase: 'impact', lifetime: 0.3, size: 0.56, rotation: 20, colorOverLifetime: g.crown_back!,
      sizeOverLifetime: [[0, 0.35], [0.18, 1.2], [0.5, 1], [1, 0]], render: sprite('puff'),
    }),
    em({
      id: 'crown', phase: 'impact', lifetime: 0.26, size: 0.42, rotation: 20, colorOverLifetime: g.crown!,
      sizeOverLifetime: [[0, 0.35], [0.18, 1.2], [0.5, 1], [1, 0]], render: sprite('puff'),
    }),
    em({
      // Body: the arm's stroke, a tapered arch of water over the entry point that pops and thins away.
      id: 'stroke_back', phase: 'anticipation', lifetime: 0.36, size: 1.04, textureSheet: FLAT, rotation3d: [90, 55, 0],
      bursts: [{ time: S - 0.04, count: 1 }], colorOverLifetime: g.stroke_back!,
      sizeOverLifetime: [[0, 0.55], [0.2, 1.12], [0.5, 1.05], [1, 1.15]], render: { ...arc(0.55, 0.13, 125), order: 0 },
    }),
    em({
      id: 'stroke', phase: 'anticipation', lifetime: 0.32, size: 1, textureSheet: FLAT, rotation3d: [90, 55, 0],
      bursts: [{ time: S - 0.04, count: 1 }], colorOverLifetime: g.stroke!,
      sizeOverLifetime: [[0, 0.55], [0.2, 1.12], [0.5, 1.05], [1, 1.15]], render: { ...arc(0.55, 0.09, 125), order: 0 },
    }),
    em({
      // Secondary: droplets shed off the arch, stretched along their fall.
      id: 'drops', phase: 'impact', lifetime: [0.4, 0.5], size: [0.05, 0.075], maxParticles: 14,
      bursts: [{ time: 0, count: 7 }, { time: 0.06, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      speed: [0.3, 0.7], velocity: [1.7, 1.5, 0], gravity: 9, colorOverLifetime: g.drops!,
      render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Secondary: bubbles; a couple escape before the slap, the rest rise after it and outlive the foam.
      id: 'bubbles', phase: 'anticipation', lifetime: [0.55, 0.85], size: [0.1, 0.15], maxParticles: 10,
      bursts: [{ time: 0, count: 2 }, { time: S + 0.02, count: 4 }, { time: S + 0.16, count: 3 }],
      shape: { type: 'sphere', radius: 0.25 }, space: 'world', speed: 0.05, velocity: [0, 0.7, 0],
      noise: { strength: 0.25, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: g.bubbles!,
      sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.85, 1.1], [0.92, 1.4], [1, 0]], render: sprite('ring_hard'),
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/swim',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.0,
  seed: 7,
  phases: [
    { name: 'anticipation', start: 0, end: S },
    { name: 'impact', start: S, end: 0.22 },
    { name: 'dissipation', start: 0.22, end: 1.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: grads(WATER) } },
  emitters: build(WATER),
  rigView: 'side',
});
