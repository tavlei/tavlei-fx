// Expanding pressure fronts and radial fragments for the rupture studies.
// Scale the smooth front quickly at first. Loose material rolls more slowly behind it.
import { part, sprite, flat, radial, ring, at, bounce, sphere, paint, streak, stable } from './layers';
import type { Emitter, Gradient, Vec3 } from './fxir';

export const cycle16 = (turns = 1): NonNullable<Emitter['textureSheet']> => ({
  cols: 4,
  rows: 4,
  mode: 'lifetime',
  cycles: turns,
});
export function front(id: string, span: number, life: number, color: Gradient, time = 0, dirty = false): Emitter {
  return part({
    id,
    phase: 'impact',
    time,
    lifetime: life,
    size: span,
    color,
    rotation: dirty ? 23 : 0,
    sizeOverLifetime: dirty
      ? [
          [0, 0.12],
          [0.24, 0.53],
          [0.64, 0.88],
          [1, 1],
        ]
      : [
          [0, 0.1],
          [0.21, 0.52],
          [0.54, 0.85],
          [1, 1],
        ],
    render: flat(sprite(dirty ? 'pressure_scour' : 'pressure_lip'), dirty ? -2 : -1, dirty ? 1 : 1.22),
  });
}
export function shunt(
  id: string,
  n: number,
  speed: number,
  lift: number,
  tint: Gradient,
  hue: 'stone' | 'ice' = 'stone',
  start = 0.024,
): Emitter[] {
  return ring(
    n,
    (a, i) => {
      const v = radial(a, speed * (0.77 + 0.21 * (((i * 5) % 7) / 6)), lift * (0.78 + 0.16 * (i % 3)));
      return at(
        radial(a, 0.028, 0.046),
        part({
          id: id + '_' + i,
          phase: 'impact',
          lifetime: [0.61, 1.14],
          size: hue === 'ice' ? [0.11, 0.243] : [0.064, 0.149],
          count: 2,
          shape: sphere(0.021),
          speed: [0.013, 0.14],
          velocity: v,
          color: tint,
          gravity: 6.36,
          collision: { ...bounce, bounce: 0.22, dampen: 0.63 },
          rotation: [-67, 67],
          textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
          render: paint(sprite(hue === 'ice' ? 'facet_chips' : 'rock_chips'), 1, 1.21),
        }),
        start + 0.013 * (i % 3),
      );
    },
    0.037,
  );
}
export function tongues(
  id: string,
  n: number,
  speed: number,
  width: number,
  life: number,
  color: Gradient,
  turn = 0,
): Emitter[] {
  return ring(
    n,
    (a, i) =>
      at(
        radial(a, 0.082, 0.093),
        part({
          id: id + '_' + i,
          phase: 'impact',
          size: width,
          lifetime: life,
          velocity: radial(a, speed, 0.09),
          sizeOverLifetime: [
            [0, 0.43],
            [0.2, 1],
            [0.74, 0.63],
            [1, 0.21],
          ],
          color,
          render: streak(0.175, 1, 1.19, sprite('pressure_pick')),
        }),
        0.016 * (i % 2),
      ),
    turn,
  );
}
export function ringSpray(
  id: string,
  n: number,
  radius: number,
  lift: number,
  tint: Gradient,
  time = 0.03,
): Emitter[] {
  return ring(n, (a, i) =>
    at(
      radial(a, radius, 0.026),
      part({
        id: id + '_' + i,
        phase: 'impact',
        size: [0.021, 0.057],
        lifetime: [0.29, 0.71],
        count: 6,
        shape: sphere(0.065),
        speed: [0.18, 0.63],
        velocity: radial(a, 0.093, lift * (0.83 + (i % 4) * 0.063)),
        gravity: 3.31,
        color: tint,
        render: streak(0.083, 2, 1.37),
      }),
      time + 0.018 * (i % 4),
    ),
  );
}
export function rainColumn(
  id: string,
  p: Vec3,
  start: number,
  flight: number,
  span: number,
  color: Gradient,
  land: Emitter,
): Emitter[] {
  if (land.anchor !== 'target' || land.phase !== 'impact')
    throw Error('The splash must be an immediate impact at the target');
  if (flight <= 0.12 || p[1] <= 0) throw Error('Positive drop height and travel time required');
  const speed = stable(p[1] / flight);
  return [
    ...at(
      p,
      part({
        id,
        phase: 'impact',
        lifetime: flight,
        size: span,
        velocity: [0, -speed, 0],
        color,
        render: streak(0.083, 1, 1.19),
      }),
      start,
    ),
    ...at([p[0], 0.032, p[2]], land, stable(start + flight)),
  ];
}
