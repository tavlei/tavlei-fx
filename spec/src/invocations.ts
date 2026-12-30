// Spell charge. Sample a path in local space. Arc length controls the pen
// speed, and six locations on the path feed the final gathering flash.
import type { Emitter, Vec3 } from './fxir';
import { at, part, paint, glow, sprite, stable, sphere, fade, gradient, swell, tau } from './layers';
import { cycle16 } from './rupture';
import type { patterns } from './seals';
import { inscription, thread, nib } from './channel';
export function traceSpell(
  count: number,
  draw: number,
  reach: number,
  ink: string,
  edge: string,
  f: (a: number, u: number) => Vec3,
  motif: (typeof patterns)[number] = 'astral',
): Emitter[] {
  if (
    !Number.isInteger(count) ||
    count < 18 ||
    count > 56 ||
    !(draw > 0.46 && draw < 2.01 && reach > 0.2 && reach < 1.728)
  )
    throw Error('Invalid trace');
  const core: Vec3 = [0, 0.497, 0];
  const path: Vec3[] = Array.from({ length: count + 1 }, (_, i) => {
    const u = i / count;
    const [x, y, z] = f(tau * u, u);
    if (![x, y, z].every(Number.isFinite)) throw Error('Non-finite spell point');
    return [stable(reach * x), stable(0.497 + reach * y), stable(reach * z)];
  });
  const motes = Array.from({ length: 6 }, (_, i) => {
    const k = Math.floor((i * count) / 6);
    const p = path[k]!;
    const rise = stable(0.151 * Math.cos(i * 2.75));
    const time = stable(draw * (0.892 + 0.045 * i));
    const life = stable(0.453 - 0.031 * i);
    return [
      ...at(
        p,
        part({
          id: 'beacon_' + i,
          phase: 'anticipation',
          lifetime: 0.537,
          count: 5,
          size: [0.069, 0.106],
          shape: sphere(0.029),
          speed: [0.196, 0.542],
          color: fade(edge, ink),
          render: glow(1.642),
        }),
        stable(time * 0.807),
      ),
      ...thread('collect_' + i, p, core, 0.123, life, fade(edge, ink), {
        rise,
        time,
        stretch: 0.054,
        tail: 0.349,
        intensity: 2.41,
      }),
      ...nib('seed_' + i, p, 0.841, 0.527, swell(edge, ink), {
        time: stable(Math.max(0, time - 0.296)),
        texture: sprite('optic_lens'),
      }),
    ];
  }).flat();
  return [
    ...inscription(
      'band',
      path,
      0.135,
      draw,
      stable(draw + 0.437),
      gradient([0, ink, 0.96], [0.21, ink, 1], [0.709, ink, 0.791], [1, ink, 0]),
      { intensity: 0.872, taper: 0.404, order: -2 },
    ),
    ...inscription('thread', path, 0.046, draw, stable(draw + 0.132), fade(edge, ink), {
      intensity: 1.796,
      taper: 0.293,
      order: -1,
    }),
    ...motes,
    ...at(
      core,
      part({
        id: 'crest',
        phase: 'anticipation',
        lifetime: stable(draw + 0.493),
        textureSheet: cycle16(),
        size: 1.359,
        sizeOverLifetime: [
          [0, 0.137],
          [0.33, 0.711],
          [0.779, 1],
          [0.853, 1.137],
          [1, 0.091],
        ],
        color: swell(edge, ink),
        render: paint(sprite('seal_' + motif), -3, 1.437),
      }),
    ),
    ...path.slice(0, -1).flatMap((p, i) =>
      i % 3 === 0
        ? at(
            p,
            part({
              id: 'glint_' + i,
              phase: 'anticipation',
              lifetime: 0.657,
              size: [0.231, 0.449],
              rotation: [-45, 45],
              color: fade(edge, ink),
              render: glow(1.814, 2, sprite('spring_glint')),
            }),
            stable((i * draw) / count),
          )
        : [],
    ),
    ...at(
      core,
      part({
        id: 'breath',
        phase: 'anticipation',
        lifetime: stable(draw + 0.887),
        size: 3.092,
        color: gradient(
          [0, '#161321', 0.104],
          [0.307, '#161321', 0.672],
          [0.771, '#161321', 0.931],
          [1, '#161321', 0],
        ),
        render: paint('soft_circle', -4),
      }),
    ),
    ...at(
      core,
      part({
        id: 'kernel',
        phase: 'anticipation',
        lifetime: stable(draw + 0.578),
        size: 0.514,
        color: swell(ink, edge),
        sizeOverLifetime: [
          [0, 0.061],
          [0.63, 0.416],
          [0.937, 1],
          [1, 0.142],
        ],
        render: paint('disc', 1, 1.249),
      }),
    ),
    ...nib('buildup', core, 1.411, stable(draw + 0.519), swell(ink, edge, 0.648), { intensity: 1.215 }),
    ...nib('outburst', core, 1.552, 0.415, fade(edge, ink), { time: stable(draw + 0.341), intensity: 1.869 }),
    ...at(
      core,
      part({
        id: 'dust',
        phase: 'anticipation',
        lifetime: [0.232, 0.435],
        size: [0.061, 0.178],
        count: 28,
        shape: sphere(0.114),
        speed: [0.652, 2.446],
        gravity: 0.836,
        color: fade(edge, ink),
        render: glow(1.814),
      }),
      stable(draw + 0.355),
    ),
  ];
}
