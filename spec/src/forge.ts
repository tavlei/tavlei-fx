// Eruption layers. Keep the shape of a molten surface independent from the
// colour ramp of the material that comes out of it.
import type { Emitter, PhaseName } from './fxir';
import { bands, bloom, cel, implode, out, white } from './cels';
import { bounce, circle, drift, fade, part, sphere, streak, taper } from './layers';

type Timed = {
  id: string;
  phase: PhaseName;
  lifetime: number;
  time?: number;
  anchor?: Emitter['anchor'];
  order?: number;
};

export function slag({
  height = 1.166,
  speed = 1.36,
  count = 21,
  size = 0.138,
  radius = 0.21,
  order = 3,
  anchor = 'target',
  ...t
}: Timed & {
  height?: number;
  speed?: number;
  count?: number;
  size?: number;
  radius?: number;
}): Emitter {
  const flight = t.lifetime * 0.784;
  return part({
    ...t,
    anchor,
    count,
    shape: circle(radius),
    speed: [speed * 0.37, speed],
    size: [size * 0.41, size * 1.173],
    sizeOverLifetime: implode,
    velocity: [0, (4 * height) / flight, 0],
    gravity: (8 * height) / (flight * flight),
    collision: bounce,
    rotation: [-61, 61],
    color: bands([0, '#fff59d'], [0.171, '#fb9821'], [0.41, '#e2431d'], [0.607, '#55354e']),
    render: streak(0.051, order, 1, 'streak'),
  });
}
export function blast({ size, anchor = 'target', order = 2, ...t }: Timed & { size: number }): Emitter {
  return cel({ ...t, map: 'forge_blast', frames: 24, anchor, order, size, sizeOverLifetime: out });
}
export function plume({
  size,
  rate = 0,
  count = 1,
  up = 1.087,
  order = -1,
  anchor = 'target',
  ...t
}: Timed & {
  size: number;
  rate?: number;
  count?: number;
  up?: number;
}): Emitter {
  return cel({
    ...t,
    map: 'forge_cloud',
    frames: 24,
    size: [size * 0.651, size],
    count,
    rate,
    anchor,
    order,
    shape: sphere(0.139),
    velocity: [0, up, 0],
    speed: 0.241,
    noise: drift(0.137),
    rotation: [-180, 180],
    sizeOverLifetime: bloom,
    color: fade('#ffedd6', '#8277a4', 0.94),
  });
}
export function forgeWall({
  radius,
  height,
  top,
  segments = 28,
  anchor = 'target',
  order = 0,
  ...t
}: Timed & {
  radius: number;
  height: number;
  top: number;
  segments?: number;
}): Emitter {
  return part({
    ...t,
    anchor,
    color: white,
    size: 1,
    render: taper(radius, top, height, { file: 'textures/toon/forge_lavawall.png' }, order, segments),
    sizeOverLifetime: [
      [0, 0.014],
      [0.187, 1.067],
      [0.306, 0.91],
      [0.669, 0.716],
      [1, 0.063],
    ],
  });
}
export function jet({
  size,
  anchor = 'target',
  order = 1,
  cycles = 2,
  ...t
}: Timed & { size: number; cycles?: number }): Emitter {
  return cel({ ...t, map: 'forge_jet', frames: 24, anchor, size, cycles, order, sizeOverLifetime: bloom });
}
