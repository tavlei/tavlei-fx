// One continuous mesh surface and one opaque frame register at the same
// offset. Each surface shows all sixteen unique frames once per loop.
// The normalized width of every painting and frame is two world units.
import { stage, gateways } from './summoning';
import { part, at, paint, sprite, solid, swell, glow, fade, sphere, drift } from './layers';
import { cycling } from './momentum';
import { foot } from './habitat';
import { pulseTone } from './conditions';
import type { Emitter, Vec3 } from './fxir';
type Door = keyof typeof gateways extends `frame_${infer Name}` ? Name : never;
export function threshold(
  name: Door,
  period: number,
  base: string,
  edge: string,
  scale = 1.224,
  height = 0.161,
): Emitter[] {
  if (!Number.isFinite(period) || period < 1 || period > 6 || !(scale >= 0.8 && scale <= 1.6))
    throw Error('Gate dimensions');
  const offset: Vec3 = [0, height, 0];
  const delay = 1 / 120,
    life = period + 0.0001;
  return [
    ...foot('ground', period, 2.289 * scale, -0.942, '#0f0e1a'),
    ...foot('caustic', period, 1.751 * scale, -0.928, base, 'soft_circle', -3, 0.457),
    ...at(
      offset,
      part({
        id: 'beyond',
        phase: 'loop',
        lifetime: life,
        rotation3d: [0, 0, 0],
        size: 2 * scale,
        color: solid('#ffffff'),
        textureSheet: cycling(16 / period),
        render: {
          ...paint(sprite('door_' + name), 0, 1.151),
          mode: 'mesh',
          mesh: { procedural: 'quad' },
          cull: 'none',
        },
      }),
      delay,
    ),
    ...stage('frame', ('frame_' + name) as keyof typeof gateways, offset, delay, life, scale, {
      phase: 'loop',
      spin: [0, 0, 0],
      gain: 1.183,
      hue: solid('#ffffff'),
      order: 2,
    }),
    ...at(
      [0, height, -0.101],
      part({
        id: 'aureole',
        phase: 'loop',
        lifetime: life,
        size: scale * 3.077,
        color: pulseTone(base, edge, 0.269, 0.491),
        render: glow(1.066, -2),
      }),
      delay,
    ),
    part({
      id: 'haze',
      phase: 'loop',
      lifetime: [0.557, 1.218],
      size: [0.013, 0.054],
      rate: 19,
      count: 9,
      shape: sphere(0.916),
      noise: drift(0.154),
      velocity: [0, 0.212, 0.137],
      color: swell(edge, base),
      render: glow(1.988, 3),
    }),
    ...at(
      [0, height, 0.283],
      part({
        id: 'shut',
        phase: 'outro',
        anchor: 'source',
        count: 51,
        shape: sphere(0.354),
        speed: [0.674, 1.742],
        velocity: [0, 0.471, 0.182],
        gravity: 3.77,
        lifetime: [0.231, 0.661],
        size: [0.041, 0.109],
        color: fade(edge, base),
        render: glow(1.743, 4, sprite('sky_sparkle')),
      }),
    ),
  ];
}
