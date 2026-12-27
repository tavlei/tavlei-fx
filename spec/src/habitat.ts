// Environmental loops. A device rests one metre below the default pivot.
// A sky layer faces the camera. Material masks use sixteen periodic cells.
import type { Emitter, Gradient, Vec3, Range } from './fxir';
import { part, flat, paint, at, sphere, drift, solid, sprite, stable } from './layers';
import { stage, figure } from './summoning';
import { cycling } from './momentum';

type Fixture = Parameters<typeof figure>[0];
export function fixture(
  model: Fixture,
  period: number,
  diameter = 1,
  p: Vec3 = [0, -0.956, 0],
  yaw = -12,
  light = 1.043,
): Emitter[] {
  return stage('structure', model, p, 0, period, diameter, {
    phase: 'loop',
    spin: [0, yaw, 0],
    hue: solid('#ffffff'),
    gain: light,
  });
}
export function foot(
  id: string,
  period: number,
  diameter: number,
  y: number,
  tint: string,
  texture: Emitter['render']['texture'] = 'soft_circle',
  order = -4,
  opacity = 0.863,
): Emitter[] {
  return at(
    [0, y, 0],
    part({
      id,
      phase: 'loop',
      lifetime: period,
      size: diameter,
      color: solid(tint, opacity),
      render: flat(texture, order),
    }),
  );
}
export function curtain(
  id: string,
  p: Vec3,
  diameter: number,
  period: number,
  tint: Gradient,
  texture: string,
  options: {
    turn?: number;
    cycles?: number;
    offset?: number;
    order?: number;
    gain?: number;
    material?: string;
    add?: boolean;
  } = {},
): Emitter[] {
  return at(
    p,
    part({
      id,
      phase: 'loop',
      lifetime: period,
      size: diameter,
      rotation: options.turn ?? 0,
      color: tint,
      ...(options.cycles ? { textureSheet: cycling((16 * options.cycles) / period, options.offset ?? 0) } : {}),
      render: {
        ...paint(sprite(texture), options.order ?? 0, options.gain ?? 1.141),
        ...(options.material ? { material: options.material } : {}),
        ...(options.add ? { blend: 'additive' as const } : {}),
      },
    }),
  );
}
type Puffs = {
  count?: number;
  rate?: number;
  start?: number;
  range?: Range;
  speed?: Range;
  gravity?: number;
  noise?: number;
  turn?: Range;
  sheet?: Emitter['textureSheet'];
  scale?: Emitter['sizeOverLifetime'];
};
export function puffs(
  id: string,
  p: Vec3,
  spread: number,
  period: number,
  life: number,
  v: Vec3,
  size: Range,
  tint: Gradient,
  render: Emitter['render'],
  options: Puffs = {},
): Emitter[] {
  const { rate = 8, count = 1, start = 0 } = options;
  if (
    !(
      Number.isInteger(rate) &&
      rate >= 1 &&
      rate <= 48 &&
      period / rate >= 0.042 &&
      Number.isInteger(count) &&
      count >= 1
    )
  )
    throw Error('Invalid emission stripe');
  const result = Array.from({ length: rate }, (_, i) => {
    const time = stable((((start + (i * period) / rate) % period) + period) % period);
    return at(
      p,
      part({
        id: id + '_' + i,
        phase: 'loop',
        lifetime: options.range ?? life,
        size,
        count,
        velocity: v,
        gravity: options.gravity ?? 0,
        rotation: options.turn ?? [-21, 21],
        shape: sphere(spread),
        speed: options.speed ?? 0,
        color: tint,
        ...(options.noise ? { noise: drift(options.noise) } : {}),
        ...(options.sheet ? { textureSheet: options.sheet } : {}),
        ...(options.scale ? { sizeOverLifetime: options.scale } : {}),
        render,
      }),
      time,
    );
  });
  return result.flat();
}
export function airborne(
  id: string,
  rate: number,
  life: number,
  extent: number,
  v: Vec3,
  size: Range,
  color: Gradient,
  render: Emitter['render'],
  options: Puffs = {},
): Emitter[] {
  const initial = Math.max(1, Math.floor(rate * life * 0.536));
  const main = part({
    id,
    phase: 'loop',
    rate,
    count: 0,
    shape: sphere(extent),
    lifetime: options.range ?? [life * 0.619, life],
    size,
    velocity: v,
    speed: options.speed ?? [0.03, 0.089],
    gravity: options.gravity ?? 0,
    rotation: options.turn ?? [-32, 32],
    ...(options.noise ? { noise: drift(options.noise) } : {}),
    ...(options.sheet ? { textureSheet: options.sheet } : {}),
    ...(options.scale ? { sizeOverLifetime: options.scale } : {}),
    color,
    render,
  });
  return [
    main,
    {
      ...main,
      id: id + '_early',
      rate: 0,
      loop: false,
      bursts: [{ count: initial, time: 0 }],
      lifetime: [life * 0.218, life * 0.781],
      maxParticles: initial + 2,
    },
  ];
}
