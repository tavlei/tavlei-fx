// vortex/whirlpool, realistic (water; damage): a spinning water funnel that holds its place and drags things down.
// The funnel is a sunken cone (flipped procedural cone, tilted a little off true) wrapped in code-drawn soft swirl
// flipbooks (tools/textures/procedural/swirl_water.py: noisy spiral streaks whose rows turn a whole number of times per
// loop, faster in the throat than at the mouth): a deep-blue water body with lighter and darker streaks that darkens
// down into the throat, and over it broken white foam streaks, densest at the mouth. A soft dark pool (order -1) under it
// shows through the broken mouth edge. The funnel opens in a streaked water surface that thins away outward (no hard
// mouth edge), and on it a flat ring of foam streaks spirals in, fading to
// nothing at both edges (no hard ring). Off the rim: fine spray streaks and droplets thrown up and out that arc down
// under gravity and die where they land.
// Foam arms differ in width, brightness and length and fray at the edges. A low skirt round the mouth flings drops off
// the rim along the spin over a broken mist band (tools/textures/procedural/swirl_rim_spray.py). The outro erodes every
// layer with noise as it fades, centre first (no clean edge, no pop).
// Intro: the funnel sinks open from a point while the first drops jump; loop: one swirl cycle, spray at steady rates
// (no seam); outro: the funnel fills back in and throws a last plume of drops up that fall back and die.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
const flat = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

const INTRO = 0.5;
const PERIOD = 2.4;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.8;

/** Soft swirl flipbooks: 64 frames per loop cycle, every row back where it started at the end (seamless). */
const SWIRL = (k: 'funnel_water' | 'funnel_foam' | 'surface_foam' | 'surface_water' | 'rim_spray') => ({ file: `textures/procedural/swirl_${k}.png` });
// Always from frame 0: fps mode does not wrap, so a later start frame would run off the atlas before the cycle ends.
const turning = () => ({ cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD });
/** The funnel: a cone flipped so it sinks from the mouth (at the anchor) down to the throat; tilted a little off true. */
const funnel = { procedural: 'cone' as const, radiusBottom: 1.25, radiusTop: 0, height: 0.9, segments: 64 };
const TILT: [number, number, number] = [185, 20, 4];
/** The surface round the mouth: a flat ring of foam (its texture fades out at both edges). */
const skirt = { procedural: 'ring' as const, inner: 0.95, outer: 1.95, segments: 64 };
/** The water surface the funnel opens in: from just inside the mouth out to where it thins away. */
const pool = { procedural: 'ring' as const, inner: 1.1, outer: 2.05, segments: 64 };

/** One mesh particle per loop cycle (plus a little overlap); size 1 keeps mesh metres. The burst sits just after the
 * cycle start: at 0 it also fired on the step the loop hands over to the outro, leaving a stray full funnel there. */
const cycle = {
  phase: 'loop' as const, anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true,
  rate: 0, bursts: [{ time: 0.02, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05, size: 1,
  sizeOverLifetime: [[0, 1], [1, 1]] as [number, number][],
};
/** The spray skirt: a low cone flaring out and up from the mouth; its flipbook flings drops off the rim along the spin. */
const sprayCone = { procedural: 'cone' as const, radiusBottom: 1.12, radiusTop: 2.0, height: 0.3, segments: 64 };
const meshLayer = (id: string, mesh: typeof funnel | typeof skirt | typeof pool | typeof sprayCone, tex: Parameters<typeof SWIRL>[0], color: Gradient,
  o: { yaw?: number; scale?: number; material?: string } = {}): Emitter => ({
  id, ...cycle, size: o.scale ?? 1, textureSheet: turning(), colorOverLifetime: color,
  rotation3d: mesh === funnel ? TILT : [0, o.yaw ?? 0, 0],
  render: { mode: 'mesh', mesh, texture: SWIRL(tex), blend: 'alpha', intensity: 1, cull: 'none', material: o.material ?? 'water' },
});
const scaled = (c: [number, number][], s: number): [number, number][] => c.map(([t, v]) => [t, v * s]);
/** The intro copy of a mesh layer: sinks open from a point, a little past full size, and settles. */
const opening = (e: Emitter): Emitter => ({
  ...e, id: `${e.id}_open`, phase: 'intro', loop: false, lifetime: INTRO + 0.03, size: 1,
  sizeOverLifetime: scaled([[0, 0.05], [0.6, 0.85], [0.85, 1.04], [1, 1]], e.size as number),
});
/** The outro copy: fills back in, shrinking a little and fading out over the whole outro (no pop in the last frames).
 * The funnel, foam and rim spray go first (`fast`), calming to a lighter blue, so the centre clears first and no grey
 * disc is left over light ground; the outer water surface is then eaten away by noise (the `calm` material's dissolve),
 * so no clean ellipse is left. */
const closing = (e: Emitter, fast = false): Emitter => {
  const k = e.colorOverLifetime[0]!;
  return {
    ...e, id: `${e.id}_fill`, phase: 'outro', loop: false, lifetime: END - LOOP_END - 0.02, size: 1,
    render: fast ? e.render : { ...e.render, material: 'calm' },
    sizeOverLifetime: scaled([[0, 1], [0.5, 0.85], [1, 0.6]], e.size as number),
    colorOverLifetime: fast
      ? [k, { t: 0.25, color: '#2f6db0', a: k.a * 0.5 }, { t: 0.5, color: '#4a88c8', a: 0 }, { t: 1, color: '#4a88c8', a: 0 }]
      // the water calms to a clearer, lighter blue as it thins, never a grey slate over light ground
      : [k, { t: 0.35, color: '#2f6db0', a: k.a * 0.7 }, { t: 0.75, color: '#4a88c8', a: 0 }, { t: 1, color: '#4a88c8', a: 0 }],
  };
};

const water = meshLayer('pool', pool, 'surface_water', flat('#123f7e', 1), { yaw: 100 });
const body = meshLayer('body', funnel, 'funnel_water', flat('#164a92', 1));
const foam = meshLayer('foam', funnel, 'funnel_foam', flat(W[4], 1), { scale: 0.97 });
const surface = meshLayer('surface', skirt, 'surface_foam', flat('#cfeaf8', 0.75), { yaw: 35 });
/** Rim spray: drops flung off the rim along the spin, over a low broken mist band hugging the rim. */
const rimSpray = meshLayer('rim', sprayCone, 'rim_spray', flat('#d4ebfa', 0.9), { yaw: 70 });

/** Spray streaks and droplets thrown off the swirling mouth, arcing down, gone where they land. */
const drops = (id: string, o: Partial<Emitter>): Emitter => ({
  id, phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 45, bursts: [], maxParticles: 80,
  lifetime: [0.6, 0.85], speed: [1.2, 2.3], size: [0.03, 0.05], shape: { type: 'cone', angle: 40, radius: 1.15 }, gravity: 9.8,
  velocity: [0, 1.4, 0], collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
  // pale at birth, then the mid blue, so they read on dark and light ground alike
  colorOverLifetime: [{ t: 0, color: W[3], a: 0 }, { t: 0.08, color: W[3], a: 1 }, { t: 0.45, color: W[2], a: 1 }, { t: 1, color: W[1], a: 0 }],
  render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  ...o,
});
const throat = (o: Partial<Emitter>): Emitter => ({
  id: 'throat', ...cycle, size: 2.1, colorOverLifetime: flat(W[0], 1),
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  ...o,
});

const emitters: Emitter[] = [
  // The throat: a soft dark pool under the funnel, seen through the thin water deep down (depth).
  throat({ id: 'throat_open', phase: 'intro', loop: false, lifetime: INTRO + 0.03, sizeOverLifetime: [[0, 0.1], [0.8, 1], [1, 1]],
    colorOverLifetime: [{ t: 0, color: W[0], a: 0 }, { t: 0.8, color: W[0], a: 1 }, { t: 1, color: W[0], a: 1 }] }),
  throat({}),
  // Outro: the throat fills in with the calming water (lighter blue) as the funnel fades, so no hard hole is left.
  throat({ id: 'throat_fill', phase: 'outro', loop: false, lifetime: END - LOOP_END - 0.02, sizeOverLifetime: [[0, 1], [1, 0.6]],
    colorOverLifetime: [{ t: 0, color: W[0], a: 1 }, { t: 0.3, color: '#2f6db0', a: 0.45 }, { t: 0.55, color: '#4a88c8', a: 0 }, { t: 1, color: '#4a88c8', a: 0 }] }),
  ...[water].flatMap((e) => [opening(e), e, closing(e)]),
  ...[body, foam, surface, rimSpray].flatMap((e) => [opening(e), e, closing(e, true)]),
  // Intro: the first drops jump as the funnel opens.
  drops('drops_open', { phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0.1, count: 24 }] }),
  // Loop: a few drops and longer spray streaks thrown up off the rim (the rim skirt carries the spin-flung spray).
  drops('drops', { rate: 22, maxParticles: 40 }),
  drops('spray', { rate: 12, maxParticles: 20, size: [0.025, 0.035], speed: [2, 3],
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
    colorOverLifetime: [{ t: 0, color: W[3], a: 0 }, { t: 0.06, color: W[3], a: 1 }, { t: 0.5, color: W[2], a: 0.9 }, { t: 1, color: W[1], a: 0 }] }),
  // Outro: the collapse throws a last plume of drops up from the centre; they fall back under gravity and are gone
  // before the end.
  drops('drops_close', { phase: 'outro', loop: false, rate: 0, bursts: [{ time: 0.04, count: 40 }], shape: { type: 'cone', angle: 22, radius: 0.35 },
    speed: [2, 3], lifetime: [0.4, 0.6] }),
];

export default defineEffect({
  id: 'vortex/whirlpool',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  materials: {
    // Swirl layers: frame blending between the 64 turning frames (no uv distortion: it would sample the next cell).
    water: { nodes: [{ node: 'flipbook', blend: true }] },
    // Outro: the calming outer water is eaten away by noise (no clean edge left as it fades).
    calm: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 16, scroll: [0, 0], octaves: 3, seed: 4 },
      { node: 'dissolve', from: 0, to: 0.95, edge: 0.08, edgeColor: '#6fa6dc' }] },
  },
  emitters,
  rigView: 'elevated',
});
