// muzzle/shotgun, toon: the firing flash of a shotgun at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a WIDE short fan, wider than long. Layers:
// - fan: five fat flame tongues splayed from the barrel (-56..56 degrees), outlined, three hard bands (dark outline,
//   amber body, near-white core); they pop past full size on frame 1-2 and burn down by frame 3;
// - core: a lobed flame ball at the barrel under the fan's root, outlined, so the fan has a chunky hub;
// - pellets: a spray of many short hot sparks in a ~20 degree cone forward, dropping a little (no outline: sparks);
// - wad: two dark debris chunks (the wad) tumbling forward and falling;
// - smoke: a thick lobed cloud of flat puffs blown forward, slowing, rising, banded light to dark and thinning out
//   last (low value and saturation, so the flash stays the hottest thing); the only additive layer is a small glow.
// One look, recoloured per element (physical: warm amber; neutral: cool slate). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Smoke = readonly [string, string, string];
/** taxonomy/element.yaml ramps, dark to light, with the smoke greys that go with each (low saturation). */
const RAMPS: Record<string, { p: Palette; smoke: Smoke }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#4a443f', '#6e6760', '#9a928a'] },
  neutral: { p: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'], smoke: ['#3e4654', '#606b7c', '#8f9aab'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Fan tongue angles (degrees from the firing line). */
const FAN = [-56, -28, 0, 28, 56] as const;

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
    // Lit from inside for a frame, then the smoke greys, darkening and thinning.
    smoke: bandsAt([[0, p[3], 0.9], [0.12, s[2], 0.8], [0.42, s[1], 0.62], [0.72, s[0], 0.32]]),
    wad: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    pellets: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    hub_outline: bandsAt([[0, p[0], 1]]),
    hub: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    hub_core: bandsAt([[0, p[4], 1]]),
  };
  FAN.forEach((_, i) => {
    g[`fan_outline${i}`] = bandsAt([[0, p[0], 1]]);
    g[`fan${i}`] = bandsAt([[0, p[3], 1], [0.5, p[2], 1]]);
    g[`fan_core${i}`] = bandsAt([[0, p[4], 1]]);
  });
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

/** Fan tongue scale pop: past full size on frame 1-2, then burning down. */
const FAN_POP: [number, number][] = [[0, 0.55], [0.3, 1.12], [0.6, 0.95], [1, 0.35]];
/** One fan layer (outline, body or core): a streak tongue per angle, drifting out along it from the barrel. */
const fanLayer = (name: string, size: number, order: number): Emitter[] =>
  FAN.map((deg, i) => {
    const r = (deg * Math.PI) / 180;
    // the side tongues are a little longer, so the fan's far edge is a wide arc, not a point
    const k = 1 + Math.abs(deg) / 300;
    const v = 4.5 * k;
    return {
      id: `${name}${i}`, phase: 'impact' as const, ...at, ...once(),
      lifetime: 0.14, size: size * k, rotation: deg, velocity: [v * Math.cos(r), v * Math.sin(r), 0],
      shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [], sizeOverLifetime: FAN_POP,
      render: { mode: 'billboard' as const, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order },
    };
  });

// Draw order: order 0 holds glow, smoke, wad, pellets (back to front); order 1 the outlines (hub and fan);
// order 2 the amber bodies; order 3 the white cores.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat, about the hub's size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.1, size: 1.4, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Smoke: a thick lobed cloud of flat puffs blown forward out of the barrel, slowing, rising, thinning out last.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.5, 0.62], speed: [0.5, 1.1], size: [0.5, 0.72], bursts: [{ time: 0.02, count: 9 }, { time: 0.05, count: 5 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'local', velocity: [1.7, 0.35, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.15, 1], [0.6, 1.2], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wad: two dark chunks tumbling forward out of the cloud and falling (debris).
    id: 'wad', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.32, 0.4], speed: [0.4, 0.9], size: [0.2, 0.24], bursts: [{ time: 0.02, count: 2 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [4.2, 0.9, 0], gravity: 12,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Pellets: many short hot sparks in a ~20 degree cone forward, dropping a little.
    id: 'pellets', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 26,
    lifetime: [0.18, 0.3], speed: [1.6, 3.4], size: [0.045, 0.055], bursts: [{ time: 0.005, count: 24 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [10, 0, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Hub: a lobed flame ball at the barrel under the fan's root, outlined, popping and burning down.
    id: 'hub_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.13, size: 1.05, rotation: 15, velocity: [1.5, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  ...fanLayer('fan_outline', 1.75, 1),
  {
    id: 'hub', phase: 'impact', ...at, ...once(),
    lifetime: 0.13, size: 0.88, rotation: 15, velocity: [1.5, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  ...fanLayer('fan', 1.5, 2),
  {
    id: 'hub_core', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.55, rotation: 15, velocity: [1.5, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.35, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 },
  },
  ...fanLayer('fan_core', 0.95, 3).map((e) => ({ ...e, lifetime: 0.09 })),
];

export default defineEffect({
  id: 'muzzle/shotgun',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.66,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.66 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 25, seconds: 0.08 }] },
});
