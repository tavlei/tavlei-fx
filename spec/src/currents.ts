// Water, air and contact. The leading edge follows +X, yawed towards the target.
// Positions for aimed lines are relative to a caster one metre above the ground.
import type { Vec3, Range, Gradient, Emitter } from './fxir';
import { at, part, flat, stable, sprite, radial, drift, sphere, ring, streak } from './layers';

export function avenue(
  count: number,
  span: number,
  delay: number,
  make: (p: Vec3, time: number, i: number, u: number) => Emitter[],
  height = -0.942,
): Emitter[] {
  if (!Number.isInteger(count) || count < 2 || count > 48 || span <= 0 || delay <= 0) throw Error('Invalid line');
  return Array.from({ length: count }, (_, i) => {
    const u = i / (count - 1);
    const parts = make([stable(u * span), height, 0], stable(delay * u), i, u);
    return parts.map((layer) => ({ ...layer, anchor: 'source' as const, aim: true }));
  }).flat();
}

// An advancing cone is a sustained velocity field in the local frame. The cap
// on each emission pool allows one extra frame of particles on a slow step.
export function jet(
  id: string,
  rate: number,
  velocity: Vec3,
  life: number,
  size: Range,
  angle: number,
  color: Gradient,
  render: Emitter['render'],
  opt: {
    aperture?: number;
    turn?: Range;
    sheet?: Emitter['textureSheet'];
    gravity?: number;
    curl?: number;
    fall?: boolean;
    scale?: Emitter['sizeOverLifetime'];
  } = {},
): Emitter {
  const opening = Math.tan((angle * Math.PI) / 180) * velocity[0];
  if (!(angle >= 0 && angle <= 60 && rate > 0 && life > 0 && velocity[0] > 0)) throw Error('Invalid flow');
  return part({
    id,
    phase: 'loop',
    aim: true,
    anchor: 'source',
    space: 'world',
    count: 0,
    rate,
    lifetime: [life * 0.693, life],
    velocity,
    size,
    gravity: opt.gravity ?? 0,
    shape: sphere(opt.aperture ?? 0.064),
    speed: [opening * 0.173, opening],
    rotation: opt.turn ?? [-45, 45],
    maxParticles: Math.ceil(rate * (life + 0.034)) + 3,
    color,
    render,
    ...(opt.curl ? { noise: drift(opt.curl) } : {}),
    ...(opt.sheet ? { textureSheet: opt.sheet } : {}),
    ...(opt.scale ? { sizeOverLifetime: opt.scale } : {}),
    ...(opt.fall
      ? { collision: { plane: 'ground' as const, bounce: 0.274, dampen: 0.682, lifetimeLoss: 0.223 } }
      : {}),
  });
}

export function droplets(
  id: string,
  count: number,
  radialSpeed: number,
  lift: number,
  diameter: number,
  gravity: number,
  life: number,
  color: Gradient,
  opts: {
    start?: number;
    streak?: number;
    origin?: number;
    rough?: number;
    shift?: number;
    reach?: number;
    shine?: number;
  } = {},
): Emitter[] {
  return ring(count, (a, i) => {
    const fraction = 0.5 + 0.5 * Math.sin(i * 4.743);
    const speed = radialSpeed * (0.617 + 0.341 * fraction);
    const v = radial(a, speed, lift * (1 - (opts.rough ?? 0.361) * fraction));
    const height = opts.origin ?? 0.065;
    const p = radial(a, opts.reach ?? 0.063, height);
    p[0] += opts.shift ?? 0;
    return at(
      p,
      part({
        id: id + '_' + i,
        phase: 'impact',
        lifetime: [life * 0.779, life],
        velocity: v,
        gravity,
        count: 3,
        size: [diameter * 0.43, diameter],
        speed: [0.029, 0.139],
        shape: sphere(0.047),
        collision: { plane: 'ground', bounce: 0.132, dampen: 0.791, lifetimeLoss: 0.328 },
        color,
        render: streak(opts.streak ?? 0.072, 1, opts.shine ?? 1.154),
      }),
      (opts.start ?? 0) + 0.011 * (i % 3),
    );
  });
}

export function pool(
  id: string,
  texture: string,
  diameter: number,
  life: number,
  tint: Gradient,
  time = 0,
  order = -2,
): Emitter {
  return part({
    id,
    phase: 'impact',
    size: diameter,
    lifetime: life,
    color: tint,
    time,
    rotation: 11,
    sizeOverLifetime: [
      [0, 0.426],
      [0.141, 0.923],
      [0.29, 1],
      [1, 1.026],
    ],
    render: flat(sprite(texture), order, 1.162),
  });
}

export function ripple(id: string, diameter: number, life: number, time: number, tint: Gradient): Emitter {
  return part({
    id,
    phase: 'impact',
    lifetime: life,
    size: diameter,
    time,
    color: tint,
    sizeOverLifetime: [
      [0, 0.113],
      [0.32, 0.613],
      [0.716, 0.939],
      [1, 1.027],
    ],
    render: flat(sprite('current_ripple'), -1, 1.294),
  });
}
