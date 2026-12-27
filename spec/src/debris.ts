// Layer primitives for hard and soft surface responses. All speeds are m/s.
// Initial velocity is split between lift and radial spread to keep energy above the floor.
import { bounce, part, flat, streak, paint, circle, sphere, drift, sprite, sheet, chips } from './layers';
import type { Emitter, Gradient, Range, Vec3 } from './fxir';

export function stamp(
  id: string,
  texture: string,
  size: number,
  tint: Gradient,
  life: number,
  time = 0,
  order = -3,
): Emitter {
  return part({
    id,
    phase: 'impact',
    time,
    lifetime: life,
    size,
    rotation: [-12, 12],
    color: tint,
    sizeOverLifetime: [
      [0, 0.48],
      [0.058, 0.98],
      [0.16, 1],
      [1, 1.02],
    ],
    render: flat(sprite(texture), order),
  });
}

export function fracture(
  id: string,
  count: number,
  lift: number,
  spread: number,
  size: Range,
  tint: Gradient,
  texture = 'rock_chips',
  options: { time?: number; bias?: Vec3; life?: Range; gravity?: number; earth?: boolean } = {},
): Emitter {
  const v = options.bias ?? [0, 0, 0];
  return part({
    id,
    phase: 'impact',
    time: options.time ?? 0,
    lifetime: options.life ?? [0.64, 1.18],
    count,
    size,
    shape: circle(0.071),
    speed: [0.17 * spread, spread],
    velocity: [v[0], v[1] + lift, v[2]],
    gravity: options.gravity ?? 8.4,
    rotation: [-175, 175],
    color: tint,
    textureSheet: chips,
    ...(options.earth === false ? {} : { collision: bounce }),
    sizeOverLifetime: [
      [0, 0.61],
      [0.12, 1],
      [0.66, 0.94],
      [1, 0.39],
    ],
    render: paint(sprite(texture), 1, 1.08),
  });
}
export function plume(
  id: string,
  kind: 'smoke_billow' | 'smoke_wisp' | 'debris_burst' | 'dust_kick' | 'smoke_plume',
  color: Gradient,
  span: number,
  life: number,
  time: number,
  velocity: Vec3 = [0.083, 0.12, 0],
  opacity = 1,
): Emitter {
  return part({
    id,
    phase: 'impact',
    time,
    lifetime: life,
    size: span,
    velocity,
    noise: drift(0.052),
    rotation: [-13, 13],
    color: color.map((k) => ({ ...k, a: k.a * opacity })),
    textureSheet: sheet,
    render: paint(sprite(kind), -1, 1.15),
  });
}

export function grains(
  id: string,
  count: number,
  radius: number,
  spread: number,
  lift: number,
  gravity: number,
  life: Range,
  size: Range,
  tint: Gradient,
  stretch = 0.044,
): Emitter {
  return part({
    id,
    phase: 'impact',
    count,
    lifetime: life,
    shape: circle(radius),
    speed: [spread * 0.23, spread],
    velocity: [0.053, lift, 0],
    gravity,
    size,
    color: tint,
    collision: { ...bounce, bounce: 0.14 },
    render: streak(stretch, 2, 1.14),
  });
}
export function skirt(
  id: string,
  tint: Gradient,
  span: number,
  spread: number,
  life: number,
  time = 0.025,
): Emitter {
  return part({
    id,
    phase: 'impact',
    time,
    count: 10,
    lifetime: [life * 0.56, life],
    shape: circle(0.12),
    speed: [0.44 * spread, spread],
    velocity: [0, 0.17, 0],
    noise: drift(0.073),
    size: [span * 0.6, span],
    rotation: [-173, 173],
    sizeOverLifetime: [
      [0, 0.21],
      [0.54, 1],
      [1, 1.38],
    ],
    color: tint,
    render: paint(sprite('rock_grit'), 0),
  });
}
export function spray(
  id: string,
  offset: Vec3,
  amount: number,
  count: number,
  tint: Gradient,
  life: Range,
  thickness: Range,
): Emitter {
  return part({
    id,
    phase: 'impact',
    shape: sphere(0.092),
    speed: [amount * 0.36, amount],
    velocity: offset,
    size: thickness,
    count,
    lifetime: life,
    gravity: 7.3,
    collision: { ...bounce, bounce: 0.19 },
    color: tint,
    render: streak(0.087, 2, 1.13),
  });
}
