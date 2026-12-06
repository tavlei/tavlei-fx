import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
/** Neutral as a cool slate (a pure grey ramp reads colourless): dark ink, slate body, near-white core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
// impact/parry, toon: a clean deflect. Two crossed blade streaks snap open over a near-white clash burst (the cross is
// the silhouette), a thin fast ring follows, and sparks arc up and fall. Sharper and thinner than impact/block.
// Each blade half is a tapered streak with its thick head at the crossing and a sharp tip outside; its dark ink band is
// the same stroke a little wider and just as much longer (a stretched quad grows back from its head, so a bigger copy
// only spills past the tip: lengths are matched, not sizes). The blades thin, cool and fade over frames 4-6; the clash
// burst stays near white for three frames and shrinks away; puffs and glints are gone before the last frame.
const DRIFT = [0.1, 0.075] as const; // |v| = 0.125
const SPEED = Math.hypot(DRIFT[0], DRIFT[1]);
const BLADE_LEN = 1.52;
const bladeShrink: [number, number][] = [[0, 0.2], [0.15, 1.15], [0.35, 1], [0.6, 0.75], [0.8, 0.45], [1, 0.1]];
/** One half of a blade: `width` wide and BLADE_LEN long at full size; the ink band is `pad` wider on each side. */
const blade = (id: string, sx: number, sy: number, p: Palette, ink: boolean): Emitter => {
  const pad = 0.05;
  const width = ink ? 0.24 + 2 * pad : 0.24;
  const len = ink ? BLADE_LEN + pad : BLADE_LEN;
  return em({
    id, phase: 'impact', lifetime: 0.32, size: width, velocity: [sx * DRIFT[0], sy * DRIFT[1], 0],
    colorOverLifetime: ink
      ? bandsAt([[0, p[0], 1], [0.6, p[1], 1], [0.82, p[1], 0.5]])
      : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1], [0.82, p[2], 0.5]]),
    sizeOverLifetime: bladeShrink,
    render: { mode: 'stretched', stretch: (len - width) / SPEED, texture: 'streak', blend: 'alpha', intensity: 1 },
  });
};
const HALVES = [[1, 1], [-1, -1], [1, -1], [-1, 1]] as const;
/** One flat tile of the disc mask, so a mesh ring draws as a solid band (as in aura/buff). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const build = (p: Palette): Emitter[] => [
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.35, 0.45], size: [0.22, 0.28], maxParticles: 4,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.12 }, space: 'world', speed: [0.2, 0.4], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[2], 0.45], [0.5, p[1], 0.3], [0.8, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Ring: a thin band (a mesh ring, since ring_hard's band is a fixed share of its radius) facing the camera, with a
  // slightly wider ink band under it; it grows about 1.5x over frames 2-4 and is gone before frame 5.
  ...([['ring_ink', 0.415, 0.52], ['ring', 0.44, 0.5]] as const).map(([id, inner, outer]) => em({
    id, phase: 'impact', lifetime: 0.22, size: 1.65, bursts: [{ time: 0.01, count: 1 }],
    rotation3d: [90, 0, 0], textureSheet: FLAT,
    colorOverLifetime: id === 'ring_ink'
      ? bandsAt([[0, p[1], 1], [0.6, p[1], 0.7], [0.82, p[1], 0.35]])
      : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.85], [0.82, p[2], 0.45]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 0.66], [0.85, 0.97], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  ...HALVES.map(([x, y], i) => blade(`blade_back_${i}`, x, y, p, true)),
  ...HALVES.map(([x, y], i) => blade(`blade_${i}`, x, y, p, false)),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.35, 0.55], size: [0.09, 0.13], speed: [2.5, 4.5], maxParticles: 16,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'cone', angle: 60, radius: 0.04 }, space: 'world', velocity: [0, 2.2, 0], gravity: 6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Outro: staggered glints and a few puffs drifting outward outlive the cross; all gone by frame 11.
  em({
    id: 'glints', phase: 'dissipation', lifetime: [0.16, 0.24], size: [0.12, 0.2], maxParticles: 12,
    bursts: [{ time: 0.02, count: 3 }, { time: 0.1, count: 3 }, { time: 0.18, count: 3 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', speed: [0.2, 0.6],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'puffs', phase: 'dissipation', lifetime: [0.26, 0.32], size: [0.4, 0.56], maxParticles: 6,
    bursts: [{ time: 0.02, count: 2 }, { time: 0.08, count: 2 }, { time: 0.14, count: 1 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', speed: [0.8, 1.3], rotation: [0, 360], velocity: [0, 0.3, 0],
    colorOverLifetime: bandsAt([[0, p[2], 0.8], [0.45, p[1], 0.65], [0.75, p[1], 0.38]]),
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [0.8, 1.1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Clash burst: a near-white six-ray flash (frames 1-3) over a warm ink-backed disc; it shrinks away, never greys.
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.2, size: 0.5,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core_ink', phase: 'impact', lifetime: 0.2, size: 1.16, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.2, size: 0.9, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/parry',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  feel: { hitstop: { seconds: 0.06 } },
});
