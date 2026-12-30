// A ghost is emitted at the moving projectile anchor and remains in world
// space while the player travels on. Only the leading ribbon rides the root.
// Offsets at takeoff and landing assume the reference root is one metre high.
import type { Emitter } from './fxir';
import { part, glow, sprite, paint, stable, fade, swell, solid, gradient, sphere, bounce, ring } from './layers';
import { figure, type traces } from './summoning';
import { imprint, dustRoll, slip } from './momentum';
import { cycle16 } from './rupture';
export type Stride = keyof typeof traces extends `stride_${infer X}` ? X : never;
type Style = 'wake' | 'scrape' | 'tread';
type Track = { roll?: number; spin?: number; lean?: number };
export function echoRun(
  poses: Stride[],
  duration: number,
  ink: string,
  light: string,
  style: Style,
  angles: Track = {},
): Emitter[] {
  if (poses.length < 3 || poses.length > 10 || duration < 0.4 || duration / poses.length < 0.053)
    throw Error('Bad echo keys');
  const { roll = 0, spin = 0, lean = 0 } = angles;
  const gas = style === 'wake' ? 'smoke_wisp' : 'dust_kick';
  const texture = style === 'wake' ? 'season_crystal' : style === 'scrape' ? 'season_ash' : 'season_star';
  const body = poses.map((name, i) => {
    const t = i / (poses.length - 1),
      p = stable(0.012 + (duration - 0.053) * t);
    const width = style === 'scrape' ? 0.975 : 1.027;
    return part({
      id: 'pose_' + i,
      phase: 'travel',
      time: p,
      space: 'world',
      aim: true,
      lifetime: stable(0.131 + (duration * 1.26) / poses.length),
      size: width,
      color: gradient([0, '#ffffff', 0.989], [0.28, light, 0.91], [0.71, ink, 0.57], [1, ink, 0]),
      rotation3d: [stable(spin * t), stable(-8 + lean * Math.cos(t * Math.PI * 2)), stable(roll * t)],
      sizeOverLifetime: [
        [0, 0.799],
        [0.104, 1],
        [0.66, 0.981],
        [1, 0.867],
      ],
      render: figure(('stride_' + name) as keyof typeof traces, 2, 1.294),
    });
  });
  const FX = (id: 'launch' | 'landing', arrive: boolean) => {
    const phase = arrive ? 'impact' : 'anticipation',
      anchor = arrive ? 'target' : 'source';
    return [
      ...imprint(
        id + '_sign',
        [0, -0.94, 0],
        style,
        arrive ? 1.14 : 0.818,
        swell(ink, '#231526'),
        arrive ? 0.728 : 0.52,
        { phase, anchor, aim: true },
      ),
      ...dustRoll(id + '_dust', [0, -0.789, 0], [arrive ? 0.198 : -0.132, 0.412, 0], 0.914, 0.554, {
        phase,
        anchor,
        aim: true,
        kind: gas,
        dye: swell(light, ink, 0.684),
        count: 3,
      }),
      part({
        id: id + '_spark',
        phase,
        anchor,
        lifetime: 0.238,
        size: 0.784,
        color: fade(light, ink),
        render: glow(1.598, 4, sprite('optic_lens')),
      }),
    ];
  };
  const thread = part({
    id: 'ribbon',
    phase: 'travel',
    space: 'local',
    time: 0.008,
    lifetime: duration,
    size: 0.094,
    color: solid(light, 0.91),
    trail: {
      lifetime: 0.364,
      width: [
        [0, 0.942],
        [0.439, 1.384],
        [1, 0.021],
      ],
      colorOverTrail: fade(light, ink),
      minVertexDistance: 0.012,
    },
    render: glow(1.42, 1),
  });
  return [
    ...FX('launch', false),
    ...body,
    thread,
    ...ring(7, (a, i) =>
      slip('dash_' + i, 'travel', a, 0.348 + 0.074 * Math.sin(3 * a), 0.467, fade(light, ink), {
        time: stable(0.024 + i * 0.024),
        width: 0.047,
        speed: 1.149,
      }),
    ),
    part({
      id: 'flecks',
      phase: 'travel',
      count: 0,
      rate: 43,
      loop: true,
      aim: true,
      lifetime: [0.112, 0.497],
      size: [0.098, 0.277],
      speed: [0.107, 0.479],
      shape: sphere(0.218),
      velocity: [-0.181, 0.188, 0],
      color: fade(light, ink),
      gravity: 2.29,
      collision: bounce,
      textureSheet: cycle16(),
      render: paint(sprite(texture), 3, 1.31),
    }),
    ...FX('landing', true),
  ];
}
