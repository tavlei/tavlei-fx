// A one-shot companion follows a small, sampled path in source space.
// Wings attach to the same moving pivot, with an independent hinge.
// The reference clock uses three simulation steps per pose.
import type { Emitter, Vec3, Gradient } from './fxir';
import { stage, dais } from './summoning';
import {
  stable,
  solid,
  swell,
  at,
  part,
  paint,
  sprite,
  flat,
  ring,
  radial,
  fade,
  tau,
  glow,
  sphere,
  drift,
} from './layers';
import { haze, thread } from './channel';
import { cycling, dustRoll } from './momentum';
import { shimmer } from './remedies';

export const arrivalSize = (u: number) => Math.min(1, 0.119 + u * 7.76);
type Model = Parameters<typeof stage>[1];
type Pose = { p: Vec3; rot?: Vec3; size?: number };
type Settings = { at?: number; fade?: number; count?: number; order?: number; gain?: number; shade?: string };
export function companion(
  id: string,
  model: Model,
  pose: (t: number, a: number) => Pose,
  options: Settings = {},
): Emitter[] {
  const frames = options.count ?? 34;
  if (!Number.isInteger(frames) || frames < 6 || frames > 60) throw Error('Companion clip length');
  const poses = Array.from({ length: frames + 1 }, (_, j) => pose(j / frames, (j / frames) * tau));
  const step = 1 / 20;
  return poses.slice(0, -1).flatMap(({ p, rot, size }, i) => {
    const next = poses[i + 1]!.p;
    const delta = p.map((v, k) => stable((next[k]! - v) / step)) as Vec3;
    // Position is advanced once on the frame where the particle appears.
    const start = p.map((v, k) => stable(v - delta[k]! / 60)) as Vec3;
    const u = i / frames;
    const alpha = Math.min(1, 0.331 + i * 0.36, (frames - i) / (options.fade ?? 5));
    return stage(
      id + '_' + i,
      model,
      start,
      stable((options.at ?? 0) + step * i + 1 / 120),
      step + 0.0001,
      stable((size ?? 1) * arrivalSize(u)),
      {
        phase: 'release',
        velocity: delta,
        spin: (rot ?? [0, -14, 0]).map(stable) as Vec3,
        hue: solid(options.shade ?? '#fffafa', stable(alpha)),
        order: options.order ?? 2,
        gain: options.gain ?? 1.076,
      },
    );
  });
}
export function flight(kind: 'owl' | 'bat', cycles: number, route: (t: number, a: number) => Vec3): Emitter[] {
  const owl = kind === 'owl';
  const pivot = owl ? 0.312 : 0.239;
  return [
    ...companion('bird', owl ? 'snowy_owl' : 'dusk_bat', (u, a) => ({ p: route(u, a) }), { order: 2 }),
    ...([-1, 1] as const).flatMap((s) => {
      const wing = owl ? (s === 1 ? 'plume_right' : 'plume_left') : s === 1 ? 'bat_right' : 'bat_left';
      return companion(
        s === 1 ? 'right' : 'left',
        wing,
        (u, a) => {
          const [x, y, z] = route(u, a),
            k = arrivalSize(u);
          return {
            p: [x + s * pivot * k, y + (owl ? 0.661 : 0.519) * k, z + 0.048 * s * k],
            rot: [0, -14, s * ((owl ? 27 : 49) * Math.sin(a * cycles) - 8)],
          };
        },
        { order: 1, gain: 1.239 },
      );
    }),
  ];
}
export function calling(
  ink: string,
  fire: string,
  seal: string,
  radius: number,
  wait: number,
  veil = '#383149',
): Emitter[] {
  const tint = swell(fire, ink, 0.983);
  return [
    ...dais(radius, wait + 1.737, tint, seal).map((e) =>
      e.id === 'support' && (seal === 'gate_silver' || seal === 'gate_current')
        ? { ...e, textureSheet: cycling(13) }
        : e,
    ),
    ...haze('shade_cloud', [0, 0.861, -0.24], radius * 0.902, wait + 1.503, {
      tint: veil,
      time: 0.036,
      gain: 0.691,
    }),
    ...at(
      [0, 0.218, 0],
      part({
        id: 'opening',
        phase: 'anticipation',
        size: [0.061, 0.126],
        lifetime: [0.244, 0.528],
        count: 36,
        color: tint,
        velocity: [0, 0.93, 0],
        gravity: 1.2,
        shape: sphere(0.21),
        speed: [0.049, 0.627],
        noise: drift(0.279),
        render: glow(1.661, 3),
      }),
      wait * 0.692,
    ),
    ...at(
      [0, 0.483, -0.164],
      part({
        id: 'soul',
        phase: 'release',
        size: 1.94,
        lifetime: 0.931,
        color: swell(fire, ink, 0.775),
        render: glow(1.439, 0),
      }),
    ),
  ];
}
export function shore(id: string, p: Vec3, color: Gradient, atTime = 0): Emitter[] {
  return [
    ...at(
      p,
      part({
        id: id + '_ring',
        phase: 'release',
        lifetime: 0.811,
        size: 1.992,
        color,
        sizeOverLifetime: [
          [0, 0.07],
          [0.56, 0.863],
          [1, 1.187],
        ],
        render: flat(sprite('sign_range'), -1, 1.493),
      }),
      atTime,
    ),
    ...ring(11, (a, i) =>
      thread(
        id + '_' + i,
        p,
        [p[0] + 0.853 * Math.cos(a), 0.047, p[2] + 0.853 * Math.sin(a)],
        0.05,
        0.422 + 0.064 * (i % 4),
        color,
        { phase: 'release', time: atTime, stretch: 0.086, count: 3, rise: 0.152 + 0.083 * (i % 3), spread: 0.057 },
      ),
    ),
  ];
}
export function pawprint(id: string, p: Vec3, atTime: number, ink: string) {
  return [
    ...dustRoll(id + '_cloud', p, [0.039, 0.257, 0], 1.239, 0.625, {
      phase: 'release',
      time: atTime,
      dye: fade(ink, '#51495a', 0.724),
    }),
    ...shimmer(
      id + '_fleck',
      'release',
      p,
      0.194,
      13,
      0.729,
      0.178,
      swell('#fff6e5', ink),
      atTime,
      0.617,
      'sky_sparkle',
    ),
    ...at(
      p,
      part({
        id: id + '_wave',
        phase: 'release',
        lifetime: 0.513,
        size: 1.61,
        color: fade('#fff3d8', ink),
        sizeOverLifetime: [
          [0, 0.072],
          [0.48, 0.697],
          [1, 1],
        ],
        render: flat(sprite('gate_silt'), -1, 1.216),
      }),
      atTime,
    ),
  ];
}
export function plumeFan(n: number, light: Gradient, wait: number, extent = 1.22): Emitter[] {
  return ring(n, (a, i) =>
    thread('fan_' + i, radial(a, extent, 0.093), [0, 0.642, 0.167], 0.062, wait * 0.822, light, {
      time: (0.141 * wait * i) / n,
      rise: 0.492 + 0.161 * (i % 3),
      count: 4,
      spread: 0.056,
      stretch: 0.093,
    }),
  );
}
