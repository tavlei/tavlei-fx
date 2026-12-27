// A stage shell is a family of moving sparks with a common burst time.
// Place the trail and its live tip on the same discrete ballistic path.
// Times are relative to the named phase. The carrier adds 50 ms to both.
import type { Emitter, Gradient, Vec3, PhaseName } from './fxir';
import {
  part,
  at,
  solid,
  fade,
  swell,
  sphere,
  paint,
  glow,
  sprite,
  sheet,
  stable,
  gradient,
  ring,
} from './layers';
import { descent } from './skyfall';
import { nib } from './channel';
type Options = {
  phase?: PhaseName;
  time?: number;
  rise?: number;
  tail?: number;
  size?: number;
  tips?: boolean;
  noise?: number;
};
export function sparkPath(
  id: string,
  p: Vec3,
  q: Vec3,
  life: number,
  tint: Gradient,
  opt: Options = {},
): Emitter[] {
  const g = stable((8 * (opt.rise ?? 0.342)) / life ** 2);
  const phase = opt.phase ?? 'impact',
    time = opt.time ?? 0,
    width = opt.size ?? 0.042;
  const base = {
    phase,
    anchor: 'source' as const,
    lifetime: life,
    velocity: descent(p, q, life, g),
    gravity: g,
    color: tint,
    ...(opt.noise
      ? { noise: { strength: opt.noise, frequency: 2.31, scrollSpeed: 0.37, octaves: 2 as const } }
      : {}),
  };
  const tail = opt.tail ?? 0.468;
  if (tail <= 0 || tail > 1 || width <= 0) throw Error('Invalid comet');
  const trail = at(
    p,
    part({
      ...base,
      id,
      size: width,
      trail: {
        lifetime: tail,
        minVertexDistance: 0.008,
        width: [
          [0, 1],
          [0.447, 0.713],
          [1, 0.018],
        ],
        colorOverTrail: gradient([0, '#ffffff', 1], [0.382, '#fff3e0', 0.91], [1, '#efdfff', 0.035]),
      },
      render: paint('disc', 1, 1.484),
    }),
    time,
  );
  if (opt.tips === false) return trail;
  return [
    ...trail,
    ...at(p, part({ ...base, id: id + '_tip', size: width * 3.96, render: glow(2.351, 2) }), time),
  ];
}
export function salute(
  id: string,
  p: Vec3,
  time: number,
  color: string,
  diameter = 1.1,
  phase: PhaseName = 'impact',
): Emitter[] {
  return [
    ...nib(id + '_flash', p, diameter, 0.248, fade('#fffdec', color), { phase, time, intensity: 2.851 }),
    ...at(
      p,
      part({
        id: id + '_glow',
        phase,
        anchor: 'source',
        size: diameter * 1.017,
        lifetime: 0.483,
        color: fade(color, color, 0.709),
        render: glow(1.69, 0),
      }),
      time,
    ),
    ...at(
      p,
      part({
        id: id + '_mist',
        phase,
        anchor: 'source',
        size: [diameter * 0.478, diameter * 0.936],
        lifetime: [0.84, 1.344],
        shape: sphere(0.15),
        speed: [0.158, 0.465],
        velocity: [0.09, 0.14, 0],
        count: 8,
        color: swell(color, '#515570', 0.394),
        textureSheet: sheet,
        rotation: [-126, 137],
        render: paint(sprite('smoke_wisp'), -2, 1.022),
      }),
      time,
    ),
    ...at(
      p,
      part({
        id: id + '_core',
        phase,
        anchor: 'source',
        size: [0.042, 0.122],
        lifetime: [0.241, 0.52],
        shape: sphere(0.026),
        speed: [0.519, 1.371],
        count: 19,
        color: fade('#fff3d6', color),
        gravity: 1.327,
        render: glow(1.87, 2),
      }),
      time,
    ),
  ];
}
export function fuse(id: string, p: Vec3, q: Vec3, span: number, color = '#ff961f', time = 0) {
  const phase = 'anticipation';
  return [
    ...sparkPath(id, p, q, span, solid('#fff4cf'), { phase, time, size: 0.087, tail: 0.766, rise: 0.293 }),
    ...at(
      p,
      part({
        id: id + '_fuse',
        phase,
        count: 19,
        lifetime: [0.189, 0.461],
        color: fade('#fff8bb', color),
        size: [0.043, 0.117],
        velocity: [0, 0.913, 0.028],
        gravity: 3.697,
        speed: [0.149, 0.84],
        shape: sphere(0.087),
        render: glow(1.47, 2),
      }),
      time,
    ),
    ...at(
      p,
      part({
        id: id + '_bank',
        phase,
        lifetime: 0.446,
        color: swell(color, '#ffad45', 0.62),
        size: 0.891,
        render: glow(1.373, 0),
      }),
      time,
    ),
  ];
}

type Shell = {
  n: number;
  reach: number;
  life: number;
  tint: Gradient;
  turn?: number;
  depth?: number;
  offset?: number;
  opt?: Options;
};
export function chrysanthemum(id: string, p: Vec3, s: Shell): Emitter[] {
  const { n, reach, life, tint } = s;
  if (!Number.isInteger(n) || n < 4 || n > 64 || reach <= 0) throw Error('Invalid shell dimension');
  // Equal area stripes on a sphere. Scramble the azimuth by the golden angle.
  return ring(n, (_, i) => {
    const u = (2 * (i + 0.5)) / n - 1,
      h = Math.sqrt(1 - u * u);
    const a = i * 2.399963229728653 + (s.turn ?? 0);
    const q: Vec3 = [
      p[0] + reach * h * Math.cos(a),
      p[1] + reach * u - (s.offset ?? 0),
      p[2] + reach * h * Math.sin(a) * (s.depth ?? 1),
    ];
    return sparkPath(id + '_' + i, p, q, life * (0.951 + 0.027 * (i % 4)), tint, s.opt);
  });
}
export function glimmer(
  id: string,
  p: Vec3,
  t: number,
  life: number,
  size: number,
  color: Gradient,
  count = 4,
  radius = 0.052,
): Emitter[] {
  return at(
    p,
    part({
      id,
      phase: 'impact',
      anchor: 'source',
      count,
      lifetime: [0.579 * life, life],
      size: [size * 0.514, size],
      shape: sphere(radius),
      speed: [0.086, 0.378],
      velocity: [0.025, -0.073, 0],
      gravity: 0.594,
      color,
      rotation: [-69, 75],
      render: paint(sprite('sky_sparkle'), 3, 1.687),
    }),
    t,
  );
}
