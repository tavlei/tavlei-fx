// Sweep a body about its own centre at 30 poses/second. Give dust a
// separate radial path with a tangential release, so it can overtake the body.
import { eddies, stage, vanishCoat } from './summoning';
import {
  part,
  sprite,
  flat,
  paint,
  at,
  glow,
  sphere,
  fade,
  swell,
  ring,
  radial,
  stable,
  gradient,
  tau,
} from './layers';
import { clockwork } from './machinery';
import { foot } from './habitat';
import { type Emitter, type Vec3 } from './fxir';

type Key = keyof typeof eddies extends `eddy_${infer Name}` ? Name : never;
export function eddy(
  key: Key,
  period: number,
  ink: string,
  fire: string,
  tilt: number,
  wobble: number,
  turn: 1 | -1,
  size: number,
  height: number,
  centre: number,
): Emitter[] {
  const form = ('eddy_' + key) as keyof typeof eddies;
  const scale = (a: number) => size * (1 + 0.044 * Math.sin(2 * a));
  const rot = (a: number): Vec3 => [
    tilt + wobble * Math.sin(a),
    stable((turn * a * 360) / tau),
    wobble * Math.cos(a),
  ];
  const pos = (a: number): Vec3 => [0, centre + height * Math.sin(a), 0];
  const count = Math.round(period * 30);
  if (count < 18 || count > 96 || size <= 0 || Math.abs(count / 30 - period) > 1e-6)
    throw Error('Invalid rotation period');
  return [
    ...stage('windup', form, pos(0), 0.009, 0.301, size, {
      phase: 'intro',
      anchor: 'source',
      spin: rot(0),
      gain: 1.16,
      hue: gradient([0, '#ffffff', 0], [0.4, '#ffffff', 1], [1, '#ffffff', 1]),
      curve: [
        [0, 0.014],
        [0.658, 0.768],
        [1, 1],
      ],
    }),
    ...clockwork('spin', form, period, count, (t, a) => ({ p: pos(a), size: scale(a), spin: rot(a) }), {
      smooth: true,
      gain: 1.16,
    }),
    ...stage('unwind', form, pos(0), 0.007, 0.472, size, {
      phase: 'outro',
      anchor: 'source',
      spin: rot(0),
      gain: 1.16,
      hue: vanishCoat('#ffffff', 0.519),
      curve: [
        [0, 1],
        [0.201, 0.934],
        [0.782, 0.276],
        [1, 0.016],
      ],
    }),
    ...foot('floor', period, 2.492, -0.932, ink, 'soft_circle', -4, 0.64),
    ...foot('skirt', period, 2.854, -0.904, fire, sprite('pressure_scour'), -1, 0.534),
    ...at(
      [0, -0.921, 0],
      part({
        id: 'spin_up',
        phase: 'intro',
        anchor: 'source',
        lifetime: 0.482,
        size: 2.811,
        color: fade(fire, ink),
        sizeOverLifetime: [
          [0, 0.067],
          [0.718, 0.889],
          [1, 1],
        ],
        render: flat(sprite('pressure_lip')),
      }),
    ),
    part({
      id: 'escape',
      phase: 'outro',
      anchor: 'source',
      lifetime: 0.411,
      size: [0.04, 0.148],
      shape: sphere(0.486),
      speed: [0.35, 1.428],
      velocity: [0, 0.396, 0.007],
      count: 39,
      color: fade(fire, ink),
      render: glow(1.34),
    }),
  ];
}

export function driftRing(
  period: number,
  n: number,
  r: number,
  lift: number,
  speed: number,
  rise: number,
  ink: string,
  fire: string,
  loops: number,
  glitter = false,
): Emitter[] {
  if (!Number.isInteger(n) || n < 5 || n > 36 || !Number.isInteger(loops) || !loops || r < 0.06)
    throw Error('Invalid debris path');
  return ring(n, (angle, i) => {
    const a = angle * loops;
    const pos = radial(a, r * (1 + 0.238 * Math.cos(angle * 3)), lift + rise * Math.sin(2 * angle));
    return at(
      pos,
      part({
        id: 'grains_' + i,
        phase: 'loop',
        count: glitter ? 5 : 3,
        size: glitter ? [0.077, 0.211] : [0.048, 0.153],
        velocity: radial(a + Math.sign(loops) * 1.583, speed, 0.368),
        speed: [0.034, 0.337],
        shape: sphere(0.098),
        rotation: [-31, 55],
        lifetime: [0.263, 0.582],
        color: swell(fire, ink),
        render: glitter ? glow(1.448, 3, sprite('pit_star')) : paint(sprite('pit_grain'), 2, 1.28),
      }),
      stable((period * i) / n + 1 / 120),
    );
  });
}
