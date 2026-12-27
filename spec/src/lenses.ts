// A camera-facing plane in the shared rig spans 4.38 metres. Leave a
// narrow margin and keep the centre clear so a target stays readable.
import type { Emitter, Gradient, Vec3 } from './fxir';
import { at, part, paint, sprite } from './layers';
import { cycling } from './momentum';

export function lens(
  id: string,
  file: string,
  period: number,
  ink: Gradient,
  order: number,
  opts: {
    turns?: number;
    start?: number;
    material?: string;
    size?: number;
    gain?: number;
    angle?: number;
  } = {},
): Emitter {
  if (!(period > 0 && Number.isInteger(opts.turns ?? 0) && (opts.turns ?? 0) >= 0))
    throw Error('Invalid lens cycle');
  const render = paint(sprite(file), order, opts.gain ?? 1.046);
  if (opts.material) render.material = opts.material;
  return part({
    id,
    phase: 'loop',
    space: 'local',
    lifetime: period,
    size: opts.size ?? 4.19,
    color: ink,
    rotation: opts.angle ?? 0,
    ...(opts.turns ? { textureSheet: cycling((16 * opts.turns) / period, opts.start ?? 0) } : {}),
    render,
  });
}

export function streamDrop(
  id: string,
  p: Vec3,
  time: number,
  life: number,
  scale: number,
  tone: Gradient,
  slide: number,
  angle: number,
): Emitter[] {
  // Larger drops accelerate under gravity. Some drops stay in place.
  return at(
    p,
    part({
      id,
      phase: 'loop',
      size: scale,
      rotation: angle,
      lifetime: life,
      velocity: [0.096 * slide, -0.083 * slide, 0],
      gravity: slide,
      sizeOverLifetime: [
        [0, 0.06],
        [0.13, 1.069],
        [0.281, 1],
        [0.712, 0.917],
        [1, 0.667],
      ],
      color: tone,
      render: { ...paint(sprite('lens_drop'), 1, 1.362), material: 'water' },
    }),
    time,
  );
}
