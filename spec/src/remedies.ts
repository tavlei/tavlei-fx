// Protective effects, staged drops of rain and swinging lights. Units are
// metres and seconds. Flight times in the helpers exclude at()'s 50 ms carrier.
import type { Emitter, Vec3, Gradient, PhaseName } from './fxir';
import { part, at, stable, glow, sprite, radial, drift, sphere, tau, flat, swell, fade } from './layers';
import { figure } from './summoning';
import { descent } from './skyfall';

export const shimmer = (
  id: string,
  phase: PhaseName,
  atPoint: Vec3,
  spread: number,
  count: number,
  life: number,
  diameter: number,
  light: Gradient,
  time = 0,
  rise = 0.412,
  seed = 'spring_glint',
) =>
  at(
    atPoint,
    part({
      id,
      phase,
      lifetime: [life * 0.456, life],
      count,
      size: [diameter * 0.286, diameter],
      shape: sphere(spread),
      velocity: [0, rise, 0],
      rotation: [-23, 23],
      speed: [0.011, 0.187],
      noise: drift(0.107),
      color: light,
      render: glow(1.859, 5, sprite(seed)),
    }),
    time,
  );

export function dew(
  id: string,
  origin: Vec3,
  target: Vec3,
  flight: number,
  time: number,
  body: Gradient,
  ripple: Gradient,
  bloom = false,
): Emitter[] {
  const g = 3.62,
    phase = 'anticipation';
  return [
    ...at(
      origin,
      part({
        id: 'fall_' + id,
        phase,
        lifetime: flight,
        size: 0.131,
        velocity: descent(origin, target, flight, g),
        gravity: g,
        color: body,
        render: { ...glow(1.36, 3, sprite('pit_thread')), mode: 'stretched', stretch: 0.058 },
      }),
      time,
    ),
    ...at(
      target,
      part({
        id: 'pools_' + id,
        phase,
        lifetime: 0.481,
        size: 0.546,
        sizeOverLifetime: [
          [0, 0.07],
          [0.273, 0.694],
          [1, 1.31],
        ],
        color: ripple,
        render: flat(sprite('gate_silt'), 0, 1.424),
      }),
      time + flight,
    ),
    ...(bloom
      ? at(
          target,
          part({
            id: 'lilies_' + id,
            phase,
            lifetime: 0.923,
            size: 0.581,
            rotation3d: [0, [0, 92], 0],
            color: fade('#fff8ea'),
            sizeOverLifetime: [
              [0, 0.034],
              [0.295, 1.172],
              [0.52, 1],
              [1, 0.748],
            ],
            render: figure('water_lily'),
          }),
          time + flight,
        )
      : []),
  ];
}

// Each arc is represented by a piecewise linear path. The last position and
// velocity lead back into the start of the cycle. Interleaved orbits cross
// the front and back of the shield at different heights.
export function wardTrack(
  count: number,
  steps: number,
  period: number,
  radius: number,
  color: Gradient,
): Emitter[] {
  const dt = period / steps;
  if (
    !(
      Number.isInteger(count) &&
      count > 1 &&
      count <= 6 &&
      Number.isInteger(steps) &&
      steps >= 6 &&
      steps <= 40 &&
      dt >= 0.05 &&
      radius > 0
    )
  )
    throw Error('Invalid ward orbit');
  return Array.from({ length: count }, (_, j) => {
    const step = (i: number) => {
      const a = tau * (i / steps + j / count);
      return radial(a, radius, 0.285 * Math.sin(a * 2 + j * 1.256));
    };
    return Array.from({ length: steps }, (_, i) => {
      const p = step(i),
        q = step(i + 1),
        v: Vec3 = [(q[0] - p[0]) / dt, (q[1] - p[1]) / dt, (q[2] - p[2]) / dt];
      const id = j + '_' + i;
      return [
        ...at(
          p,
          part({
            id: 'ward_' + id,
            phase: 'loop',
            lifetime: stable(dt + 0.005),
            rotation3d: [7, stable(35 - 360 * (i / steps + j / count)), stable(11 * Math.sin((tau * i) / steps))],
            size: 0.766,
            velocity: v,
            color,
            render: figure('ward_stone', 1, 1.07),
          }),
          stable(i * dt),
        ),
        ...at(
          p,
          part({
            id: 'foam_' + id,
            phase: 'loop',
            lifetime: 0.346,
            velocity: [0, 0.214, 0],
            size: 0.426,
            color: swell('#b3effa', '#5dbbea', 0.69),
            render: glow(1.21),
          }),
          stable(i * dt),
        ),
      ];
    }).flat();
  }).flat();
}

// Layers for maintained effects with several emission ages at startup.
export function mantle(
  id: string,
  rate: number,
  life: number,
  scale: number,
  radius: number,
  velocity: Vec3,
  color: Gradient,
  render: Emitter['render'],
  options: {
    turn?: number;
    scatter?: number;
    curl?: number;
    gravity?: number;
    sheet?: Emitter['textureSheet'];
  } = {},
): Emitter[] {
  const turn = options.turn ?? 34,
    start = Math.max(1, Math.floor(rate * life * 0.549));
  const steady = part({
    id,
    phase: 'loop',
    anchor: 'source',
    lifetime: [life * 0.681, life],
    space: 'local',
    count: 0,
    rate,
    size: [scale * 0.47, scale],
    shape: sphere(radius),
    speed: [0, options.scatter ?? 0.122],
    velocity,
    gravity: options.gravity ?? 0,
    rotation: [-turn, turn],
    color,
    render,
    noise: drift(options.curl ?? 0.1),
    ...(options.sheet ? { textureSheet: options.sheet } : {}),
  });
  return [
    steady,
    {
      ...steady,
      id: id + '_start',
      loop: false,
      rate: 0,
      bursts: [{ time: 0, count: start }],
      lifetime: [life * 0.319, life],
    },
  ];
}
