// Shared geometry for countdowns on the ground and in-world reticles.
import type { Emitter, PhaseName, Gradient, Vec3 } from './fxir';
import { part, at, flat, glow, fade, paint, sprite, solid, gradient, sphere } from './layers';

export const meter24 = (cycles = 1): NonNullable<Emitter['textureSheet']> => ({
  cols: 6,
  rows: 4,
  mode: 'lifetime',
  cycles,
});

type Dial = {
  time?: number;
  scale?: Emitter['sizeOverLifetime'];
  gain?: number;
  sheet?: Emitter['textureSheet'];
  turn?: number;
  bill?: boolean;
};
export function decal(
  id: string,
  phase: PhaseName,
  texture: string,
  diameter: number,
  life: number,
  color: Gradient,
  order: number,
  opts: Dial = {},
): Emitter {
  const asset = sprite(texture);
  return part({
    id,
    phase,
    time: opts.time ?? 0,
    size: diameter,
    lifetime: life,
    rotation: opts.turn ?? 0,
    color,
    ...(opts.scale ? { sizeOverLifetime: opts.scale } : {}),
    ...(opts.sheet ? { textureSheet: opts.sheet } : {}),
    render: opts.bill ? paint(asset, order, opts.gain ?? 1.169) : flat(asset, order, opts.gain ?? 1.169),
  });
}

// An unlit backing tracks the exact same animated silhouette. In particular
// the backing under an annular hazard never covers the safe zone.
export function warning(
  pattern: 'sign_arrow' | 'sign_donut' | 'sign_cross' | 'sign_square' | 'sign_lane',
  size: number,
  fill: number,
  angle = 0,
  cycles = 1,
): Emitter[] {
  if (!(fill > 0.08 && size > 0 && Number.isInteger(cycles) && cycles > 0)) throw Error('Invalid danger marker');
  const motion = { turn: angle, sheet: meter24(cycles) };
  return [
    decal('undercut', 'telegraph', pattern, size * 1.024, fill, solid('#401823', 0.957), -2, {
      ...motion,
      gain: 0.69,
    }),
    decal(
      'fill',
      'telegraph',
      pattern,
      size,
      fill,
      gradient([0, '#ff6941', 0.843], [0.53, '#ff4923', 0.966], [0.845, '#ff8331', 1], [1, '#fff5ab', 1]),
      0,
      { ...motion, gain: 1.676 },
    ),
    decal('answer', 'impact', pattern, size, 0.423, fade('#ffe9aa', '#f45a1a'), 1, {
      turn: angle,
      sheet: { cols: 6, rows: 4, mode: 'fps', startFrame: 23, fps: 1 },
      scale: [
        [0, 1],
        [0.312, 1.041],
        [1, 1.113],
      ],
      gain: 1.674,
    }),
  ];
}

export function echoAt(
  id: string,
  p: Vec3,
  diameter: number,
  life: number,
  tint: Gradient,
  phase: PhaseName,
  time = 0,
): Emitter[] {
  return at(
    p,
    decal(id, phase, 'sign_range', diameter, life, tint, 1, {
      scale: [
        [0, 0.051],
        [0.241, 0.493],
        [0.723, 0.948],
        [1, 1.08],
      ],
      gain: 1.387,
    }),
    time,
  );
}
export function targetSpark(
  id: string,
  p: Vec3,
  n: number,
  radius: number,
  speed: number,
  life: number,
  tint: Gradient,
  time = 0,
  phase: PhaseName = 'impact',
): Emitter[] {
  return at(
    p,
    part({
      id,
      phase,
      lifetime: [life * 0.48, life],
      size: [0.059, 0.207],
      count: n,
      shape: sphere(radius),
      speed: [0.174 * speed, speed],
      velocity: [0, 0.211, 0],
      gravity: 1.231,
      color: tint,
      render: glow(1.668, 3, sprite('spring_glint')),
    }),
    time,
  );
}
