// Depending on their depth the two halves of a moving front may overlap,
// just like two drifting layers of cloud. Births follow a fixed sequence.
// Each source advances by an integer number of cycles per playback period.
import type { Emitter, Vec3, Range } from './fxir';
import { part, at, drift, paint, glow, sprite, solid, stable, gradient, flat, sphere } from './layers';
import { cycling } from './momentum';
export const seasons = [
  'cloud',
  'swallow',
  'maple',
  'plume',
  'umbrella',
  'moth',
  'crystal',
  'star',
  'bows',
  'veil',
  'corona',
  'bolt',
  'pearl',
  'ash',
  'ring',
  'fan',
  'kite',
  'bat',
  'rays',
  'mint',
  'ray',
  'moon',
  'spiral',
  'coins',
] as const;
type Mark = (typeof seasons)[number];
export function horizon(
  id: string,
  art: Mark,
  p: Vec3,
  size: number,
  period: number,
  cycles: number,
  color: string,
  alpha: number,
  order = -2,
  rotation = 0,
  gain = 1.16,
): Emitter[] {
  if (!Number.isInteger(cycles) || cycles < 1 || period < 0.15 || size <= 0) throw Error('Invalid sky loop');
  return at(
    p,
    part({
      id,
      phase: 'loop',
      lifetime: period + 0.0001,
      size,
      rotation,
      color: solid(color, alpha),
      textureSheet: cycling((16 * cycles) / period),
      render: paint(sprite('season_' + art), order, gain),
    }),
    0.007,
  );
}

type FlowOptions = {
  spin?: Range;
  mist?: number;
  cycles?: number;
  hot?: boolean;
  spread?: number;
  order?: number;
  gravity?: number;
  skew?: number;
  alpha?: number;
  ground?: boolean;
  gain?: number;
};
// Wind enters from one side or falls across the width of the sky. Each
// stream occupies a different depth slice. The centre of the drift remains
// at the chosen origin rather than moving with the camera.
export function windborne(
  id: string,
  art: Mark,
  period: number,
  n: number,
  origin: Vec3,
  velocity: Vec3,
  life: number,
  size: Range,
  start: string,
  end: string,
  opt: FlowOptions = {},
): Emitter[] {
  if (!Number.isInteger(n) || n < 3 || n > 48 || life <= 0 || period / n < 0.041)
    throw Error('Invalid weather stream');
  const tex = sprite('season_' + art),
    order = opt.order ?? 1,
    gain = opt.gain ?? 1.33;
  const falling = Math.abs(velocity[1]) > Math.abs(velocity[0]);
  return Array.from({ length: n }, (_, j) => {
    const u = (j * 0.754877666 + 0.317) % 1,
      v = (j * 0.678927 + 0.385) % 1;
    const offset = stable(((j + 0.041) * period) / n);
    const d = (u - 0.5) * (opt.spread ?? 2.353),
      s = (v - 0.5) * 0.876;
    const x = falling ? d : s * 0.3,
      y = falling ? 0 : d,
      z = opt.ground ? d * 0.214 : s;
    const p: Vec3 = [stable(x + origin[0]), stable(y + origin[1]), stable(z + origin[2])];
    const alpha = opt.alpha ?? 0.964;
    const count = opt.ground ? 1 : 2;
    const air = opt.mist ?? 0.036,
      rot = opt.spin ?? [-21, 21];
    const gravity = opt.gravity ?? 0;
    const draw = opt.ground ? flat(tex, order, gain) : opt.hot ? glow(gain, order, tex) : paint(tex, order, gain);
    return at(
      p,
      part({
        id: id + '_' + j,
        phase: 'loop',
        lifetime: life,
        count,
        size,
        color: gradient(
          [0, start, 0],
          [0.146, start, alpha],
          [0.586, end, alpha * 0.964],
          [0.868, end, alpha * 0.75],
          [1, end, 0],
        ),
        textureSheet: cycling((16 * (opt.cycles ?? 1)) / life, art === 'ring' ? 0 : (j * 5) % 16),
        velocity: velocity.map((v) => stable(v * (1 + (opt.skew ?? 0.107) * (2 * u - 1)))) as Vec3,
        rotation: rot,
        shape: sphere(opt.ground ? 0.005 : 0.09),
        speed: opt.ground ? 0 : [0.017, 0.158],
        gravity,
        ...(air > 0 ? { noise: drift(air) } : {}),
        render: draw,
      }),
      offset,
    );
  }).flat();
}
