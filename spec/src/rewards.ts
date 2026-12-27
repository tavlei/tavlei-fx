// Reward bodies have fixed dimensions in model space. The ground mark in
// a pickup is one metre below its floating pivot, in the reference scene.
import type { Emitter, Gradient, Vec3, PhaseName } from './fxir';
import { part, sprite, at, solid, stable, ring, stroke, sphere, glow, flat, paint } from './layers';

const materials = {
  merit_star: 'treasure_brass',
  crown_coin: 'treasure_brass',
  rank_badge: 'treasure_brass',
  arrowhead: 'treasure_brass',
  festival_balloon: 'treasure_brass',
  festival_curl: 'treasure_brass',
  charter: 'treasure_lacquer',
  cuirass: 'treasure_brass',
  sun_cage: 'treasure_brass',
  first_aid: 'treasure_lacquer',
  pippin: 'treasure_lacquer',
} as const;
type Reward = keyof typeof materials;
export function reward(name: Reward, order = 1, intensity = 1.12): Emitter['render'] {
  return {
    ...paint(sprite(materials[name]), order, intensity),
    mode: 'mesh',
    mesh: { file: 'meshes/' + name + '.mesh.json' },
    cull: 'back',
  };
}

/** At rest an item rises and settles under gravity. For a rotating display
 * sample its pose at regular intervals and play a linear velocity between
 * samples. The last sample faces into the first. */
export function floatItem(
  model: Reward,
  scale: number,
  period: number,
  options: {
    tilt?: Vec3;
    bob?: number;
    steps?: number;
    turns?: number;
    color?: string;
  } = {},
): Emitter[] {
  const { tilt = [8, -14, -6], bob = 0.112, steps = 1, turns = 0, color = '#ffffff' } = options;
  if (
    steps < 1 ||
    steps > 48 ||
    !Number.isInteger(steps) ||
    !Number.isInteger(turns) ||
    period / steps < 0.048 ||
    (steps === 1 && turns !== 0)
  )
    throw Error('Invalid pickup cycle');
  const dt = period / steps;
  const phase = 'loop';
  if (steps === 1)
    return [
      part({
        id: 'display',
        phase,
        size: scale,
        lifetime: period,
        velocity: [0, (4 * bob) / period, 0],
        gravity: (8 * bob) / (period * period),
        rotation3d: tilt,
        color: solid(color),
        render: reward(model),
      }),
    ];
  const height = (i: number) => stable(bob * Math.sin((2 * Math.PI * i) / steps));
  return Array.from({ length: steps }, (_, i) =>
    at(
      [0, height(i), 0],
      part({
        id: 'display_' + i,
        phase,
        size: scale,
        lifetime: stable(dt + 0.005),
        velocity: [0, stable((height(i + 1) - height(i)) / dt), 0],
        rotation3d: [tilt[0], stable(tilt[1] + (turns * 360 * i) / steps), tilt[2]],
        color: solid(color),
        render: reward(model),
      }),
      stable(dt * i),
    ),
  ).flat();
}

export function pickupLight(period: number, diameter: number, color: Gradient, engraved = false): Emitter[] {
  const floor: Vec3 = [0, -0.92, 0];
  return [
    ...at(
      floor,
      part({
        id: 'ambient_shadow',
        phase: 'loop',
        size: diameter * 1.194,
        lifetime: period,
        color: solid('#342631', 0.72),
        render: flat('soft_circle', -3),
      }),
    ),
    ...at(
      [0, -0.901, 0],
      part({
        id: 'ambient_mark',
        phase: 'loop',
        size: diameter,
        lifetime: period,
        color,
        render: flat(sprite(engraved ? 'scribe_circle' : 'pressure_lip'), -2, 1.31),
      }),
    ),
  ];
}

export function rays(
  id: string,
  phase: PhaseName,
  origin: Vec3,
  n: number,
  len: number,
  width: number,
  life: number,
  color: Gradient,
  delay = 0,
  angle = 0,
): Emitter[] {
  return ring(
    n,
    (a, i) => {
      const distance = len * (i % 2 ? 0.734 : 1);
      const v = (r: number): Vec3 => [
        stable(origin[0] + Math.cos(a) * r),
        stable(origin[1] + Math.sin(a) * r),
        stable(origin[2] - 0.119 * r),
      ];
      return stroke(id + '_' + i, phase, v(0.065), v(distance), width * (i % 2 ? 0.73 : 1), life, color, {
        anchor: 'source',
        texture: sprite('scribe_fiber'),
        time: stable(delay + (i % 3) * 0.035),
        order: 0,
        intensity: 1.55,
      });
    },
    angle,
  );
}

export function foil(
  id: string,
  phase: PhaseName,
  p: Vec3,
  radius: number,
  size: number,
  life: number,
  count: number,
  color: Gradient,
  time = 0,
): Emitter[] {
  return at(
    p,
    part({
      id,
      phase,
      anchor: 'source',
      count,
      shape: sphere(radius),
      lifetime: [life * 0.58, life],
      size: [size * 0.34, size],
      velocity: [0.014, 0.21, 0],
      gravity: 1.17,
      speed: [0.041, 0.481],
      rotation: [-33, 45],
      color,
      render: glow(1.43, 3, sprite('pit_star')),
    }),
    time,
  );
}
