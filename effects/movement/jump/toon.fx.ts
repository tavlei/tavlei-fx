// movement/jump, toon, wind: a jump take-off. Vertical where a landing is flat: a ground ring pulls in under the feet
// (crouch) and kicks back out as a gust on release, a few lift streaks shoot up, three flat swirl crescents rise at
// three heights (wider at the top, a small updraft funnel around the legs) and a few leaves are carried up and drift
// off. Basic tier: small, low saturation, never over the body. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];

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
const mesh = (m: { procedural: 'crescent'; radius: number; width: number; arc: number; segments: number } | { procedural: 'ring'; inner: number; outer: number; segments: number }, order?: number) => ({
  mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1,
  ...(order === undefined ? {} : { order }),
});
const sprite = (texture: 'disc' | 'puff' | 'crescent' | 'streak') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

const look = (p: Palette): Record<string, Gradient> => ({
  // Telegraph in the light teal (reads on dark and light ground), hot at release, then fades out over ~3-4 frames.
  gust: bandsFade([[0, p[2], 0.95], [0.21, p[3], 0.95], [0.36, p[2], 0.95], [0.48, p[1], 0.9]]),
  lift_back: bandsAt([[0, p[1], 0.9], [0.5, p[1], 0.6]]),
  lift: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  swirl_back: bandsAt([[0, p[1], 1], [0.55, p[1], 0.7], [0.8, p[1], 0.3]]),
  swirl: bandsAt([[0, p[4], 1], [0.2, p[3], 0.95], [0.45, p[2], 0.85], [0.8, p[2], 0.4]]),
  leaves: bandsAt([[0, p[2], 1], [0.5, p[1], 0.9], [0.8, p[1], 0.5]]),
});

/** Release time (s): end of the crouch. */
const R = 0.1;

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  const swirl = (id: string, back: boolean, yaw: number, delay: number, k: number, up: number): Emitter => em({
    id, phase: 'release', lifetime: 0.42, size: (back ? 1.06 : 1) * k, textureSheet: FLAT, rotation3d: [0, yaw, 0],
    bursts: [{ time: delay, count: 1 }], velocity: [0, up, 0], colorOverLifetime: back ? g.swirl_back! : g.swirl!,
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 1.25]],
    render: mesh({ procedural: 'crescent', radius: 0.36, width: back ? 0.13 : 0.08, arc: 170, segments: 32 }),
  });
  return [
    em({
      // Anticipation then release: a thin ground ring pulls in under the feet (crouch), then kicks out as a gust.
      id: 'gust', phase: 'anticipation', lifetime: R + 0.36, size: 1, textureSheet: FLAT, colorOverLifetime: g.gust!,
      sizeOverLifetime: [[0, 1.4], [0.22, 0.55], [0.33, 0.95], [0.6, 1.3], [1, 1.4]],
      render: mesh({ procedural: 'ring', inner: 0.4, outer: 0.46, segments: 48 }, -1),
    }),
    // Three swirls at three heights, wider at the top: a small updraft funnel around the legs.
    swirl('swirl_back_a', true, 20, 0, 1.05, 3.1),
    swirl('swirl_a', false, 20, 0, 1.05, 3.1),
    swirl('swirl_back_b', true, 140, 0.03, 0.85, 2.1),
    swirl('swirl_b', false, 140, 0.03, 0.85, 2.1),
    swirl('swirl_back_c', true, 260, 0.06, 0.65, 1.2),
    swirl('swirl_c', false, 260, 0.06, 0.65, 1.2),
    em({
      id: 'lift_back', phase: 'release', lifetime: [0.24, 0.3], size: [0.1, 0.12], maxParticles: 7,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.24 }, speed: 0, velocity: [0, 5.5, 0],
      colorOverLifetime: g.lift_back!, sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'lift', phase: 'release', lifetime: [0.24, 0.3], size: [0.06, 0.075], maxParticles: 7,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.24 }, speed: 0, velocity: [0, 5.5, 0],
      colorOverLifetime: g.lift!, sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Residue: two leaves carried up, tumbling, drifting off.
      id: 'leaves', phase: 'release', lifetime: [0.6, 0.75], size: [0.32, 0.38], maxParticles: 4,
      bursts: [{ time: 0.03, count: 4 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', speed: [0.3, 0.6],
      velocity: [0.4, 1.6, 0], gravity: 1.4, rotation: [0, 360],
      noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: g.leaves!, sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [1, 0.4]], render: sprite('streak'),
    }),
  ];
};

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/jump',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.9,
  seed: 5,
  phases: [
    { name: 'anticipation', start: 0, end: R },
    { name: 'release', start: R, end: 0.2 },
    { name: 'dissipation', start: 0.2, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: { wind: { gradients: grads(WIND) } },
  emitters: build(WIND),
  rigView: 'elevated',
});
