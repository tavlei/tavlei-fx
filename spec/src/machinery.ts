// One sampled pose per instant. The child model uses the same three-step
// placement delay as its stationary support. A pose may also translate at
// constant speed to the next sample. Each part keeps its own local pivot.
import type { Emitter, Vec3, Gradient } from './fxir';
import { stage } from './summoning';
import { solid, stable, tau, at, part, paint, sprite, glow, fade, swell, sheet } from './layers';
import { foot, puffs } from './habitat';

type Model = Parameters<typeof stage>[1];
type Pose = { p: Vec3; spin?: Vec3; size?: number };
export function clockwork(
  id: string,
  model: Model,
  period: number,
  samples: number,
  pose: (t: number, angle: number, index: number) => Pose,
  opt: { order?: number; gain?: number; tint?: Gradient; smooth?: boolean } = {},
): Emitter[] {
  // Begin between fixed ticks. A burst scheduled at exactly zero would wait
  // an extra tick when the simulation time lands on the loop boundary.
  const step = period / samples;
  if (
    !Number.isInteger(samples) ||
    samples < 2 ||
    step < 1 / 30 ||
    samples > 96 ||
    !Number.isFinite(period) ||
    Math.abs(step * 60 - Math.round(step * 60)) > 1e-6
  )
    throw Error('Invalid clockwork sampling');
  const frames = Array.from({ length: samples }, (_, i) => pose(i / samples, (tau * i) / samples, i));
  return frames.flatMap(({ p, spin, size }, i) => {
    const target = frames[(i + 1) % samples]!.p;
    const velocity = p.map((v, j) => stable((target[j]! - v) / step)) as Vec3;
    return stage(
      id + '_' + i,
      model,
      p.map(stable) as Vec3,
      stable(i * step + 1 / 120),
      stable(step + 0.0001),
      size ?? 1,
      {
        phase: 'loop',
        spin: (spin ?? [0, 0, 0]).map(stable) as Vec3,
        gain: opt.gain ?? 1.076,
        order: opt.order ?? 2,
        hue: opt.tint ?? solid('#ffffff'),
        ...(opt.smooth ? { velocity } : {}),
      },
    );
  });
}
export function plot(
  model: Model,
  period: number,
  shadow = 2.43,
  scale = 1,
  yaw = 0,
  base = -0.953,
  gain = 1.146,
): Emitter[] {
  return [
    ...foot('foundation', period, shadow, base + 0.015, '#161528'),
    ...stage('structure', model, [0, base, 0], 1 / 120, period + 0.0001, scale, {
      phase: 'loop',
      spin: [0, yaw, 0],
      hue: solid('#ffffff'),
      gain,
    }),
  ];
}
export function flue(id: string, p: Vec3, period: number, size = 1, tilt = 0.289, hot = false): Emitter[] {
  return puffs(
    id,
    p,
    0.054 * size,
    period,
    1.334,
    [tilt, 0.691 * size, 0.022],
    [0.282 * size, 0.73 * size],
    swell(hot ? '#ee7454' : '#bcd8fc', '#777fa1', 0.8),
    paint(sprite('smoke_wisp'), -1, 1.161),
    {
      rate: 18,
      sheet,
      noise: 0.12,
      turn: [-37, 55],
      scale: [
        [0, 0.412],
        [0.66, 1],
        [1, 1.341],
      ],
    },
  );
}
export function lamplight(
  id: string,
  p: Vec3,
  period: number,
  size: number,
  tint: Gradient,
  order = 3,
): Emitter[] {
  return at(p, part({ id, phase: 'loop', size, lifetime: period, color: tint, render: glow(1.216, order) }));
}
export function weld(id: string, p: Vec3, time: number, amount = 21): Emitter[] {
  return [
    ...at(
      p,
      part({
        id,
        phase: 'loop',
        size: 0.488,
        lifetime: 0.239,
        color: fade('#fff9c9', '#ff772c'),
        render: glow(2.104, 4, sprite('optic_lens')),
      }),
      time,
    ),
    ...at(
      p,
      part({
        id: id + '_stars',
        phase: 'loop',
        count: amount,
        lifetime: [0.217, 0.622],
        size: [0.031, 0.081],
        speed: [0.31, 2.221],
        velocity: [0, 1.067, 0.164],
        gravity: 4.212,
        shape: { type: 'sphere', radius: 0.046 },
        color: fade('#fff887', '#ff601c'),
        render: glow(1.812, 4),
      }),
      time,
    ),
  ];
}
