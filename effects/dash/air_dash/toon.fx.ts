// dash/air_dash, toon (wind; basic): a mid-air burst from `from` to `to`. Anticipation: short streaks snap inward to the
// body. Launch: a star pops and a fat ring of air is left behind in the air, standing across the dash (a dark rim band
// round a pale band), swelling out and thinning while a few lobed puffs roll off it. Travel: a bright aimed streak bundle
// leads, stretched speed streaks (dark backing, light core) and two curled swirl crescents trail behind. Arrival: a small
// ring snaps out with a star pop and two puffs; the launch ring and puffs thin out last. Basic tier: small, low
// saturation, simple silhouette. Numbers are art, tuned by eye on the factory renders; none is a target.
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
    anchor: 'projectile', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** The launch ring stands across the dash (normal along X), turned toward the camera so it reads as an oval. */
const RING_TURN: [number, number, number] = [0, 55, 90];
const ring = (inner: number, outer: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const sprite = (texture: 'puff' | 'star' | 'ring_hard' | 'crescent', order = 0) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order = 0) =>
  ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order });

const look = (p: Palette): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[1], 1], [0.45, p[2], 1], [0.8, p[4], 1]]),
  launch_star_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.7]]),
  launch_star: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  ring_rim: bandsFade([[0, p[0], 1], [0.7, p[0], 0.8]]),
  ring_back: bandsFade([[0, p[1], 1], [0.25, p[1], 0.9], [0.5, p[1], 0.8], [0.7, p[1], 0.7]]),
  ring: bandsFade([[0, p[4], 1], [0.15, p[3], 1], [0.4, p[2], 0.85], [0.7, p[2], 0.6]]),
  ring_puff_back: bandsAt([[0, p[1], 0.85], [0.45, p[1], 0.6], [0.75, p[1], 0.3]]),
  ring_puff: bandsAt([[0, p[3], 0.95], [0.4, p[2], 0.8], [0.7, p[2], 0.45]]),
  streaks_back: bandsAt([[0, p[1], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.2]]),
  streaks: bandsAt([[0, p[2], 1], [0.4, p[2], 0.9], [0.8, p[1], 0.55]]),
  swirl_a: bandsFade([[0, p[3], 1], [0.35, p[2], 0.9], [0.7, p[1], 0.6]]),
  swirl_b: bandsFade([[0, p[3], 1], [0.35, p[2], 0.9], [0.7, p[1], 0.6]]),
  head_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
  head: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  land_ring: bandsFade([[0, p[3], 1], [0.3, p[2], 0.8], [0.6, p[1], 0.45]]),
  land_star_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.7]]),
  land_star: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.8]]),
  land_puff: bandsAt([[0, p[2], 0.85], [0.45, p[1], 0.65], [0.75, p[1], 0.35]]),
});

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    // Anticipation: streaks snap inward to the body, aimed along the dash.
    em({
      id: 'gather', phase: 'anticipation', anchor: 'source', aim: true, lifetime: [0.1, 0.12], size: [0.06, 0.08], maxParticles: 10,
      bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.5 }, space: 'local', speed: -4,
      colorOverLifetime: g.gather!, sizeOverLifetime: [[0, 0.6], [1, 1]], render: streak(0.05, 1),
    }),
    // Launch: the ring of air left behind (dark rim band under a pale band), swelling and thinning in place.
    // A darkest outer rim keeps the ring's edge readable on light backgrounds; all three fade out over the last ~3 frames.
    ...([['ring_rim', 0.49, 0.56, -2], ['ring_back', 0.3, 0.52, -1], ['ring', 0.34, 0.47, 0]] as const).map(([id, inner, outer, order]) => em({
      id, phase: 'travel', anchor: 'source', lifetime: 0.8, size: 1, maxParticles: 1, textureSheet: FLAT, rotation3d: RING_TURN,
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 0.3], [0.08, 1.15], [0.17, 1], [0.7, 1.45], [1, 1.6]], render: ring(inner, outer, order),
    })),
    // Lobed puffs rolling off the ring.
    ...([['ring_puff_back', [0.26, 0.32], -1], ['ring_puff', [0.18, 0.23], 0]] as const).map(([id, size, order]) => em({
      id, phase: 'travel', anchor: 'source', lifetime: [0.42, 0.52], size, maxParticles: 6, bursts: [{ time: 0.02, count: 5 }],
      shape: { type: 'circle', radius: 0.35 }, speed: [0.5, 0.9], velocity: [-0.6, 0, 0], rotation: [0, 360],
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0]], render: sprite('puff', order),
    })),
    ...([['launch_star_back', 0.7, 0], ['launch_star', 0.52, 1]] as const).map(([id, size, order]) => em({
      id, phase: 'travel', anchor: 'source', lifetime: 0.16, size, maxParticles: 1, rotation: 10, colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [0.55, 1], [1, 0.3]], render: sprite('star', order),
    })),
    // Travel: stretched speed streaks trailing behind the body (dark backing first).
    ...([['streaks_back', [0.1, 0.13], 0], ['streaks', [0.055, 0.08], 1]] as const).map(([id, size, order]) => em({
      id, phase: 'travel', aim: true, loop: true, lifetime: [0.2, 0.26], size, maxParticles: 20, rate: 45,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [1, 0, 0],
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 1], [1, 0.3]], render: streak(0.45, order),
    })),
    // Curled swirl crescents dropped behind the body, turned opposite ways (a curl above and one below the path).
    ...([['swirl_a', 0.08, 30], ['swirl_b', 0.18, 200]] as const).map(([id, time, rot]) => em({
      id, phase: 'travel', lifetime: 0.32, size: 0.55, maxParticles: 1, bursts: [{ time, count: 1 }], rotation: rot,
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.35, 1], [1, 1.2]], render: sprite('crescent'),
    })),
    // Head: a tight aimed bundle of streaks (dark backing, near-white core) leads the dash.
    ...([['head_back', [0.2, 0.26], 1], ['head', [0.1, 0.14], 2]] as const).map(([id, size, order]) => em({
      id, phase: 'travel', aim: true, loop: true, lifetime: 0.1, size, maxParticles: 14, rate: 70,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: id === 'head' ? 0.1 : 0.12 }, space: 'local', velocity: [1.5, 0, 0],
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 1], [1, 0.4]], render: streak(0.5, order),
    })),
    // Arrival.
    em({
      id: 'land_ring', phase: 'impact', anchor: 'target', lifetime: 0.3, size: 1.1, maxParticles: 1, colorOverLifetime: g.land_ring!,
      sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.15]], render: sprite('ring_hard'),
    }),
    em({
      id: 'land_puff', phase: 'impact', anchor: 'target', lifetime: [0.4, 0.5], size: [0.22, 0.28], maxParticles: 4,
      bursts: [{ time: 0, count: 4 }], shape: { type: 'circle', radius: 0.3 }, speed: [1.3, 1.7], velocity: [0.3, 0, 0],
      rotation: [0, 360], colorOverLifetime: g.land_puff!, sizeOverLifetime: [[0, 0.4], [0.3, 1], [0.75, 1.1], [1, 0]],
      render: sprite('puff'),
    }),
    ...([['land_star_back', 0.62, 0], ['land_star', 0.46, 1]] as const).map(([id, size, order]) => em({
      id, phase: 'impact', anchor: 'target', lifetime: 0.16, size, maxParticles: 1, rotation: 12, colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [0.55, 1], [1, 0.3]], render: sprite('star', order),
    })),
  ];
};

export default defineEffect({
  id: 'dash/air_dash',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1,
  seed: 7,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'travel', start: 0.1, end: 0.45 },
    { name: 'impact', start: 0.45, end: 0.52 },
    { name: 'dissipation', start: 0.52, end: 1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: { wind: { gradients: look(WIND) } },
  emitters: build(WIND),
});
