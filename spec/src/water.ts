// Reusable surf layers. Ballistic values specify time to splashdown and
// height above the emitter so widely different-sized splashes can share a beat.
import type { Emitter, PhaseName } from './fxir';
import { cel, implode, ink, out, white } from './cels';
import { circle, drift, paint, part, stable, taper } from './layers';
type Anchor = Emitter['anchor'];
type Pulse = { id: string; phase: PhaseName; lifetime: number; time?: number; anchor?: Anchor };

export function spray({
  id,
  phase,
  lifetime,
  time = 0,
  anchor = 'target',
  height = 0.84,
  radius = 0.15,
  speed = 1.08,
  size = 0.16,
  count = 23,
  order = 3,
}: Pulse & {
  height?: number;
  radius?: number;
  speed?: number;
  size?: number;
  count?: number;
  order?: number;
}): Emitter {
  if (height <= 0 || lifetime <= 0) throw Error('Spray height and lifetime must be positive');
  return cel({
    id,
    phase,
    anchor,
    time,
    lifetime,
    size: [size * 0.527, size * 1.29],
    count,
    map: 'tide_drop',
    frames: 1,
    rotation: [-48, 48],
    shape: circle(radius),
    speed: [speed * 0.39, speed],
    velocity: [0, stable((4 * height) / lifetime), 0],
    gravity: stable((8 * height) / (lifetime * lifetime)),
    noise: drift(0.089),
    sizeOverLifetime: implode,
    order,
  });
}
export function foamRing({
  id,
  phase,
  lifetime,
  time = 0,
  anchor = 'target',
  size,
  order = -1,
}: Pulse & { size: number; order?: number }): Emitter {
  return cel({
    id,
    phase,
    anchor,
    lifetime,
    time,
    map: 'tide_lace',
    frames: 24,
    ground: true,
    size,
    sizeOverLifetime: out,
    color: ink('#ffffff'),
    order,
  });
}
export function surf({
  id,
  phase,
  lifetime,
  time = 0,
  anchor = 'target',
  radius,
  height,
  width = 0.119,
  mode = 'lip',
}: Pulse & {
  radius: number;
  height: number;
  width?: number;
  mode?: 'lip' | 'cap' | 'column';
}): Emitter {
  const ref = { file: 'textures/toon/tide_veil.png' };
  const render: Emitter['render'] =
    mode === 'cap'
      ? {
          ...paint(ref, 0),
          mode: 'mesh',
          mesh: { procedural: 'dome', segments: 32, radius },
          cull: 'none',
        }
      : taper(radius, mode === 'column' ? radius * 0.483 : radius + width, height, ref, 0, 38);
  return part({
    id,
    phase,
    anchor,
    lifetime,
    time,
    size: 1,
    color: white,
    render,
    sizeOverLifetime: [
      [0, 0.114],
      [0.207, 1.11],
      [0.514, 0.922],
      [0.78, 0.364],
      [1, 0.012],
    ],
  });
}
