// movement/footstep, toon: one step pushing off. Unlike a landing (radial ring) this is a directional kick: the toe
// presses, then a short fan of lobed puffs and grit is kicked backward (-X) and up, over a flat heel crescent scuffed
// into the ground behind the foot. Basic tier: small, low saturation, gone in ~0.7 s. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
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
const arc = (radius: number, width: number, deg: number, order?: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});
const sprite = (texture: 'disc' | 'puff' | 'star' | 'flash') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

/** Earth: tan dust over a brown under-band. Water: pale foam and droplets; the saturated deep blues stay out (basic tier). */
const look = (p: Palette, wet = false): Record<string, Gradient> => ({
  // Residue: the heel scuff (earth) / push ripple (water), mid value, outlasts everything.
  scuff: wet
    ? bandsFade([[0, p[4], 0.85], [0.18, p[3], 0.7], [0.4, p[3], 0.45], [0.6, p[2], 0.3]])
    : bandsFade([[0, p[3], 0.85], [0.18, p[2], 0.6], [0.45, p[2], 0.4]]),
  // Core: the toe press, the one near-white beat.
  press: bandsAt([[0, p[4], 1], [0.45, p[3], 0.9]]),
  // Body: kicked puffs, a darker under-band first so they read on a light ground too.
  kick_back: wet
    ? bandsAt([[0, p[3], 0.85], [0.4, p[3], 0.6], [0.7, p[2], 0.3]])
    : bandsAt([[0, p[2], 0.9], [0.45, p[2], 0.6], [0.7, p[2], 0.38], [0.86, p[2], 0.18]]),
  kick: wet
    ? bandsAt([[0, p[4], 1], [0.35, p[4], 0.9], [0.65, p[3], 0.6]])
    : bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 0.8]]),
  // Secondary: grit / droplets flung back.
  grit: wet
    ? bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 0.8]])
    : bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[2], 0.55]]),
});

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    em({
      // Flat crescent behind the foot, opening forward: the heel scuff (earth) / push ripple (water).
      id: 'scuff', phase: 'impact', lifetime: 0.56, size: 1, textureSheet: FLAT, rotation3d: [0, 180, 0],
      colorOverLifetime: g.scuff!, sizeOverLifetime: [[0, 0.45], [0.12, 1.12], [0.3, 1], [1, 1.12]],
      render: arc(0.5, 0.15, 115, -1),
    }),
    em({
      id: 'press', phase: 'impact', lifetime: 0.13, size: 0.45, rotation: 15, colorOverLifetime: g.press!,
      sizeOverLifetime: [[0, 0.5], [0.35, 1.25], [1, 0.6]], render: sprite('star'),
    }),
    em({
      id: 'kick_back', phase: 'impact', lifetime: [0.45, 0.58], size: [0.3, 0.38], maxParticles: 8,
      bursts: [{ time: 0.02, count: 4 }, { time: 0.06, count: 3 }], space: 'world',
      speed: [0.3, 0.7], velocity: [-1.3, 0.55, 0], gravity: 1.5, rotation: [0, 360],
      colorOverLifetime: g.kick_back!, sizeOverLifetime: [[0, 0.3], [0.15, 0.9], [0.6, 1.25], [1, 0]], render: sprite('puff'),
    }),
    em({
      id: 'kick', phase: 'impact', lifetime: [0.36, 0.46], size: [0.2, 0.26], maxParticles: 8,
      bursts: [{ time: 0.03, count: 4 }, { time: 0.07, count: 3 }], space: 'world',
      speed: [0.3, 0.6], velocity: [-2.3, 1.3, 0], gravity: 4, rotation: [0, 360],
      colorOverLifetime: g.kick!, sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.75, 1.35], [0.9, 1.15], [1, 0]], render: sprite('puff'),
    }),
    em({
      id: 'grit', phase: 'impact', lifetime: [0.4, 0.5], size: [0.075, 0.1], maxParticles: 6,
      bursts: [{ time: 0.02, count: 5 }], space: 'world',
      speed: [0.9, 1.5], velocity: [-3.4, 2.6, 0], gravity: 10, rotation: [0, 360],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
      colorOverLifetime: g.grit!, sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: sprite('disc'),
    }),
  ];
};

export default defineEffect({
  id: 'movement/footstep',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.72,
  seed: 3,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.72 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: look(EARTH) }, water: { gradients: look(WATER, true) } },
  emitters: build(EARTH),
  rigView: 'elevated',
});
