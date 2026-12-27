// Trail helpers for a swinging blade, soft contact and broken slipstreams.
// Positions for the swing live directly at the projectile anchor. The blade
// is modelled from the tip back to the grip.
import type { Emitter, Vec3, Gradient, PhaseName } from './fxir';
import {
  part,
  solid,
  at,
  flat,
  gradient,
  paint,
  drift,
  sprite,
  stable,
  sphere,
  streak,
  fade,
  sheet,
  chips,
  bounce,
} from './layers';
import { prop } from './skyfall';

export const cycling = (fps = 24, frame = 0): NonNullable<Emitter['textureSheet']> => ({
  cols: 4,
  rows: 4,
  mode: 'fps',
  fps,
  startFrame: frame,
});
export function swing(travel: number, angle = 125, scale = 0.694, steps = 12): Emitter[] {
  if (!Number.isInteger(steps) || steps < 1 || steps > 30 || travel / steps < 1 / 60)
    throw Error('Invalid interval for sword');
  const dt = travel / steps;
  return Array.from({ length: steps }, (_, i) => {
    const u = (i + 0.5) / steps;
    const pose = 180 + angle * (0.5 - u);
    const sin = Math.sin(u * Math.PI);
    return part({
      id: 'blade_' + i,
      phase: 'travel',
      time: stable(i * dt),
      space: 'local',
      aim: true,
      size: scale,
      lifetime: stable(dt + 0.008),
      rotation3d: [stable(8 - 16 * u), 2, stable(pose)],
      color: solid('#eaf2ff', 0.84 + 0.16 * sin),
      render: prop('watch_blade', 1, 1.082),
    });
  });
}

type Track = { time?: number; phase?: PhaseName; anchor?: Emitter['anchor']; aim?: boolean; tilt?: number };
export function imprint(
  id: string,
  pos: Vec3,
  kind: 'scrape' | 'tread' | 'wake',
  diameter: number,
  color: Gradient,
  life: number,
  opt: Track = {},
): Emitter[] {
  return at(
    pos,
    part({
      id,
      phase: opt.phase ?? 'anticipation',
      anchor: opt.anchor ?? 'source',
      aim: opt.aim ?? false,
      lifetime: life,
      size: diameter,
      rotation: opt.tilt ?? 0,
      color,
      render: flat(sprite('pace_' + kind), -2, 1.109),
    }),
    opt.time,
  );
}

export function dustRoll(
  id: string,
  pos: Vec3,
  wind: Vec3,
  diameter: number,
  life: number,
  opt: Track & {
    kind?: 'dust_kick' | 'smoke_wisp' | 'smoke_plume' | 'smoke_billow';
    dye?: Gradient;
    count?: number;
  } = {},
): Emitter[] {
  return at(
    pos,
    part({
      id,
      phase: opt.phase ?? 'anticipation',
      anchor: opt.anchor ?? 'source',
      aim: opt.aim ?? false,
      lifetime: life,
      size: [diameter * 0.836, diameter],
      shape: sphere(0.052),
      count: opt.count ?? 1,
      rotation: opt.tilt ?? [-21, 16],
      velocity: wind,
      noise: drift(0.062),
      textureSheet: sheet,
      color:
        opt.dye ??
        gradient([0, '#986443', 0.694], [0.28, '#dab68e', 0.912], [0.797, '#b6a697', 0.548], [1, '#9f9886', 0]),
      render: paint(sprite(opt.kind ?? 'dust_kick'), -1, 1.136),
    }),
    opt.time,
  );
}

export function gritKick(
  id: string,
  pos: Vec3,
  velocity: Vec3,
  opt: Track & { amount?: number; life?: number; speed?: number } = {},
): Emitter[] {
  return at(
    pos,
    part({
      id,
      phase: opt.phase ?? 'anticipation',
      anchor: opt.anchor ?? 'source',
      aim: opt.aim ?? false,
      count: opt.amount ?? 21,
      lifetime: [0.187, opt.life ?? 0.49],
      size: [0.039, 0.12],
      shape: sphere(0.067),
      speed: [0.14, opt.speed ?? 1.07],
      gravity: 6.14,
      collision: bounce,
      velocity,
      rotation: [0, 360],
      textureSheet: chips,
      color: fade('#e4ba8b', '#664b3e'),
      render: paint(sprite('facet_chips'), 2, 1.271),
    }),
    opt.time,
  );
}

/** A static slipstream tapers off as the velocity ring moves past the observer. */
export function slip(
  id: string,
  phase: PhaseName,
  angle: number,
  span: number,
  lifetime: number,
  color: Gradient,
  opt: Track & { width?: number; speed?: number } = {},
): Emitter[] {
  const speed = opt.speed ?? 1.616;
  const p: Vec3 = [0, stable(span * Math.cos(angle)), stable(span * Math.sin(angle))];
  return at(
    p,
    part({
      id,
      phase,
      anchor: opt.anchor ?? 'source',
      aim: opt.aim ?? true,
      lifetime,
      size: opt.width ?? 0.071,
      velocity: [speed, 0, 0],
      color,
      render: streak(0.31, 2, 1.31, sprite('pace_slip')),
    }),
    opt.time,
  );
}
