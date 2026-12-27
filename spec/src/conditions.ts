// Unit status effects use a continuous layer and an independent short
// response to damage or a tick. A proc always starts in the unit's space.
import type { Emitter, Vec3, Gradient } from './fxir';
import { figure } from './summoning';
import { cycle16 } from './rupture';
import {
  at,
  part,
  sprite,
  glow,
  paint,
  sphere,
  fade,
  drift,
  stable,
  solid,
  tau,
  radial,
  gradient,
} from './layers';

export function pulseTone(calm: string, hot: string, floor = 0.39, crest = 0.931): Gradient {
  if (!(0 <= floor && floor <= crest && crest <= 1)) throw Error('Invalid response');
  return gradient(
    [0, calm, floor],
    [0.168, hot, crest],
    [0.413, calm, floor],
    [0.718, hot, crest],
    [1, calm, floor],
  );
}
export function skin(
  id: string,
  period: number,
  scale: number,
  tint: Gradient,
  texture = 'scribe_halo',
  order = -3,
): Emitter {
  return part({
    id,
    phase: 'loop',
    anchor: 'source',
    space: 'local',
    lifetime: period,
    size: scale,
    color: tint,
    render: paint(sprite(texture), order),
  });
}
// Armour or a growth at the root remains attached during movement.
export function suit(
  model: Parameters<typeof figure>[0],
  period: number,
  scale: number,
  spin: Vec3,
  tint = '#ffffff',
  intensity = 1.045,
): Emitter {
  return part({
    id: 'body',
    phase: 'loop',
    space: 'local',
    anchor: 'source',
    lifetime: period,
    size: scale,
    rotation3d: spin,
    color: solid(tint),
    render: figure(model, 0, intensity),
  });
}
export function answer(
  id: string,
  point: Vec3,
  diameter: number,
  life: number,
  hot: string,
  cool: string,
  texture = 'optic_lens',
  time = 0,
  spin = 0,
): Emitter[] {
  return at(
    point,
    part({
      id,
      phase: 'proc',
      anchor: 'source',
      lifetime: life,
      size: diameter,
      rotation: spin,
      color: fade(hot, cool),
      sizeOverLifetime: [
        [0, 0.162],
        [0.227, 1],
        [1, 1.257],
      ],
      ...(texture === 'pace_pressure' ? { textureSheet: cycle16() } : {}),
      render: glow(1.579, 5, sprite(texture)),
    }),
    time,
  );
}
export function eject(
  id: string,
  radius: number,
  count: number,
  life: number,
  diameter: number,
  impulse: number,
  velocity: Vec3,
  gravity: number,
  tint: Gradient,
  render: Emitter['render'],
  opts: { sheet?: Emitter['textureSheet']; time?: number; spin?: number; curl?: number } = {},
): Emitter {
  const spin = opts.spin ?? 78;
  return part({
    id,
    phase: 'proc',
    anchor: 'source',
    lifetime: [0.59 * life, life],
    count,
    time: opts.time ?? 0.024,
    size: [0.33 * diameter, diameter],
    velocity,
    gravity,
    speed: [0.352 * impulse, impulse],
    shape: sphere(radius),
    rotation: [-spin, spin],
    color: tint,
    render,
    ...(opts.curl ? { noise: drift(opts.curl) } : {}),
    ...(opts.sheet ? { textureSheet: opts.sheet } : {}),
  });
}

/** Orbits share neither an angular velocity nor a plane. An insect faces
 * along the tangent and bobs twice per circuit, with a small roll in turns. */
export function flies(count: number, period: number, steps = 24): Emitter[] {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 7 ||
    !Number.isInteger(steps) ||
    steps < 12 ||
    period / steps < 0.054
  )
    throw Error('Invalid swarm');
  return Array.from({ length: count }, (_, j) => {
    const dt = period / steps;
    const turns = j % 3 === 1 ? -1 : j % 3 === 2 ? 2 : 1;
    const atStep = (i: number) => {
      const a = (turns * i * tau) / steps + j * 2.21;
      return radial(
        a,
        0.627 + 0.133 * (j % 3) + 0.125 * Math.cos(3 * a),
        0.416 * Math.sin(j * 4.11) + 0.189 * Math.sin(2 * a + j * 0.49),
      );
    };
    return Array.from({ length: steps }, (_, i) => {
      const p = atStep(i),
        q = atStep(i + 1),
        v: Vec3 = [stable((q[0] - p[0]) / dt), stable((q[1] - p[1]) / dt), stable((q[2] - p[2]) / dt)];
      const yaw = stable((Math.atan2(v[0], v[2]) * 360) / tau);
      return at(
        p,
        part({
          id: 'insect_' + j + '_' + i,
          phase: 'loop',
          lifetime: stable(dt + 0.004),
          size: 0.196 + 0.039 * (j % 3),
          velocity: v,
          rotation3d: [56, yaw, stable(26 * Math.sin((tau * i) / steps))],
          color: solid('#ffffc6'),
          render: figure('greenbottle', 1, 1.145),
        }),
        stable(i * dt),
      );
    }).flat();
  }).flat();
}
