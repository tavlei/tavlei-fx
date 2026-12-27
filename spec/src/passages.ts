// Arrivals condense. Departures lift away. The two face layers sample
// the same transparent frames. All timing here includes placement latency.
import {
  at,
  part,
  glow,
  paint,
  sprite,
  fade,
  gradient,
  ring,
  radial,
  sphere,
  stable,
  drift,
  swell,
  streak,
  bounce,
} from './layers';
import { sparkPath } from './fireworks';
import { bindPoint } from './channel';
import { cycle16, front } from './rupture';
import type { Emitter, Vec3 } from './fxir';
export const departures = [
  'little_ghost',
  'bone_token',
  'burnt_candle',
  'broken_heart',
  'fallen_crown',
  'broken_vial',
  'lost_signal',
  'farewell_lantern',
  'withered_bloom',
  'vanishing_fang',
  'last_chime',
  'fractured_mask',
] as const;
export const arrivals = [
  'sun_hatch',
  'spark_fox',
  'tide_key',
  'mushroom_circle_in',
  'clockwork_chick',
  'clear_sky',
  'seed_capsule',
  'winter_owl',
  'rock_helmet',
  'new_moon',
  'rook_arrival',
  'deep_diver',
] as const;
type Token = (typeof departures)[number] | (typeof arrivals)[number];
export function passage(
  name: Token,
  palette: readonly [string, string, string],
  span: number,
  n: number,
  spin: number,
  reach: number,
  delay: number,
): Emitter[] {
  const enter = (arrivals as readonly string[]).includes(name);
  if (n < 4 || n > 21 || !Number.isInteger(n) || span < 0.881 || reach < 0.3 || !Number.isFinite(spin))
    throw Error('Invalid passage');
  const [gleam, ink, shade] = palette;
  const face = (id: string, outer: boolean) => {
    const h = enter ? 0.872 : 0.188;
    return at(
      [0, h, 0],
      part({
        id,
        phase: 'impact',
        size: outer ? 2.19 : 2.001,
        lifetime: span,
        velocity: [enter ? 0 : spin * 0.134, enter ? -0.398 : 0.573, 0.036],
        gravity: enter ? 0.054 : -0.074,
        sizeOverLifetime: enter
          ? [
              [0, 0.21],
              [0.48, 1.14],
              [0.716, 0.972],
              [0.859, 1.01],
              [1, 0.041],
            ]
          : [
              [0, 0.118],
              [0.182, 1.099],
              [0.334, 1],
              [0.83, 0.907],
              [1, 0.571],
            ],
        color: outer
          ? gradient([0, shade, 0.961], [0.78, shade, 0.991], [1, shade, 0])
          : gradient([0, ink, 1], [0.36, gleam, 0.997], [0.727, ink, 1], [1, gleam, 0]),
        textureSheet: cycle16(),
        render: paint(sprite('visit_' + name), outer ? 1 : 2, outer ? 0.597 : 1.31),
      }),
      0.007,
    );
  };
  const finish = enter ? stable(span * 0.713) : 0.086;
  return bindPoint('target', [
    ...face('border', true),
    ...face('sprite', false),
    ...at(
      [0, 0.394, 0],
      part({
        id: 'flare',
        phase: 'impact',
        lifetime: 0.312,
        size: 1.278,
        color: fade(gleam, ink),
        render: glow(1.52, 3, sprite('optic_lens')),
      }),
      finish,
    ),
    front('pressure', 2.337, Math.min(span, 0.852), swell(gleam, ink), finish),
    ...ring(
      n,
      (a, i) => {
        const height = 0.34 + (0.62 * (i % 3)) / 3;
        const from: Vec3 = [0, 0.113, 0.003],
          to = radial(a, reach * (0.862 + 0.136 * Math.sin(a * 3)), 0.072);
        return sparkPath(
          'trail_' + i,
          enter ? to : from,
          enter ? from : to,
          stable(enter ? delay - 0.074 : 0.817),
          fade(gleam, ink),
          {
            phase: enter ? 'anticipation' : 'impact',
            time: enter ? 0.009 : stable(i * 0.019),
            size: 0.069,
            tail: 0.297,
            rise: height,
          },
        );
      },
      spin,
    ),
    part({
      id: 'embers',
      phase: 'impact',
      time: finish,
      count: n * 3,
      lifetime: [0.378, 0.89],
      shape: sphere(0.185),
      speed: [0.3, 1.351],
      size: [0.022, 0.068],
      velocity: [0, enter ? 0.926 : 1.14, 0.013],
      gravity: enter ? 2.287 : 0.612,
      noise: drift(0.141),
      collision: bounce,
      color: fade(gleam, ink),
      render: streak(0.106, 4, 1.111),
    }),
  ]);
}
