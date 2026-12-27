// The target is owned by gameplay. Local pose keys ride the engine's
// projectile transform, while spent dust and the ribbon stay in world space.
// Each pose spans three 60 Hz ticks. All keys, including the last one, move.
import type { Emitter, Vec3, Gradient } from './fxir';
import { figure, artillery } from './summoning';
import { part, fade, paint, solid, glow, sprite, gradient, swell, sphere, stable, drift, streak } from './layers';
type Ammo = keyof typeof artillery extends `shot_${infer Name}` ? Name : never;
export function shot(name: Ammo, time: number, size: number, spin: (u: number) => Vec3): Emitter[] {
  const n = Math.round(time * 20);
  if (n < 4 || n > 36 || !Number.isFinite(time) || Math.abs(time * 20 - n) > 1e-5) throw Error('Flight interval');
  return Array.from({ length: n }, (_, i) => {
    const angle = spin((i + 0.5) / n);
    return part({
      id: 'shot_' + i,
      phase: 'travel',
      aim: true,
      time: stable(i / 20 + 0.001),
      space: 'local',
      lifetime: 0.05001,
      size,
      rotation3d: angle.map(stable) as Vec3,
      color: solid('#ffffff'),
      render: figure(('shot_' + name) as keyof typeof artillery, 2, 1.253),
    });
  });
}
export function contrail(time: number, ink: string, fire: string, breadth = 0.123, wick = 0.49): Emitter[] {
  const ribbon = (id: string, span: number, r: number, color: Gradient, bright = false) => {
    const life = stable(time + span);
    return part({
      id,
      phase: 'travel',
      space: 'local',
      lifetime: life,
      size: r,
      color,
      trail: {
        lifetime: span / life,
        width: [
          [0, 1],
          [0.172, 1.743],
          [0.631, 1.21],
          [1, 0.018],
        ],
        minVertexDistance: 0,
        colorOverTrail: gradient([0, '#ffffff', 1], [0.53, '#ffffff', 0.86], [1, '#ffffff', 0]),
      },
      render: bright ? glow(1.387, 0) : paint('soft_circle', -1, 1.12),
    });
  };
  return [
    ribbon(
      'vapor',
      wick,
      breadth,
      gradient([0, fire, 0.794], [0.2, ink, 0.961], [time / (time + wick), ink, 0.879], [1, ink, 0]),
    ),
    ribbon('core', wick * 0.724, breadth * 0.334, solid(fire, 0.938), true),
    part({
      id: 'quill',
      phase: 'travel',
      loop: true,
      aim: true,
      count: 1,
      rate: 38,
      lifetime: 0.407,
      shape: sphere(0.025),
      velocity: [-0.613, 0.026, 0],
      size: 0.334 + breadth,
      sizeOverLifetime: [
        [0, 0.416],
        [0.42, 0.966],
        [1, 0.16],
      ],
      color: swell('#482235', '#20293d', 0.746),
      render: paint('soft_circle', -2),
    }),
    part({
      id: 'tail_body',
      phase: 'travel',
      loop: true,
      aim: true,
      count: 1,
      rate: 47,
      lifetime: 0.409,
      shape: sphere(0.018),
      velocity: [-0.621, 0.048, 0],
      size: [0.169 + breadth, 0.304 + breadth],
      sizeOverLifetime: [
        [0, 0.32],
        [0.51, 1],
        [1, 0.213],
      ],
      color: swell(fire, ink, 0.631),
      render: paint('soft_circle', -1, 1.496),
    }),
    part({
      id: 'penumbra',
      phase: 'travel',
      space: 'local',
      lifetime: time,
      size: 1.307,
      color: gradient(
        [0, '#30283e', 0.397],
        [0.15, '#30283e', 0.831],
        [0.802, '#30283e', 0.721],
        [1, '#30283e', 0],
      ),
      render: paint('soft_circle', -3, 1),
    }),
    part({
      id: 'tail_light',
      phase: 'travel',
      space: 'local',
      lifetime: time,
      size: 0.793,
      color: swell(fire, ink, 0.693),
      render: glow(1.177, 0),
    }),
    part({
      id: 'stray',
      phase: 'travel',
      loop: true,
      count: 1,
      rate: 54,
      aim: true,
      velocity: [-0.446, 0.073, 0],
      lifetime: [0.229, 0.479],
      noise: drift(0.244),
      shape: sphere(0.071),
      speed: [0.122, 0.666],
      size: [0.034, 0.107],
      color: fade(fire, ink),
      render: glow(1.636, 1),
    }),
  ];
}
export function drawBow(time: number, ink: string, fire: string, power = 1): Emitter[] {
  return [
    part({
      id: 'release',
      phase: 'anticipation',
      lifetime: time + 0.082,
      size: 1.143 * power,
      color: swell(fire, ink),
      sizeOverLifetime: [
        [0, 0.423],
        [0.746, 1],
        [1, 0.189],
      ],
      render: glow(1.734, 1, sprite('optic_lens')),
    }),
    part({
      id: 'whisk',
      phase: 'anticipation',
      time: stable(time * 0.491),
      lifetime: [0.109, 0.301],
      shape: sphere(0.064),
      aim: true,
      velocity: [-0.693, 0.253, 0],
      size: [0.025, 0.047],
      speed: [0.482, 1.68],
      count: 19,
      color: fade(fire, ink),
      render: streak(0.098, 2, 1.35),
    }),
    part({
      id: 'cushion',
      phase: 'impact',
      lifetime: 0.686,
      size: 1.553 * power,
      rotation: 33,
      velocity: [-0.051, 0.211, 0.012],
      color: gradient(
        [0, '#281a39', 0.396],
        [0.243, '#352737', 0.794],
        [0.576, '#343152', 0.633],
        [1, '#362139', 0],
      ),
      sizeOverLifetime: [
        [0, 0.262],
        [0.442, 0.955],
        [1, 1],
      ],
      render: paint(sprite('pit_chipped'), -4, 1.186),
    }),
    part({
      id: 'flare',
      phase: 'impact',
      lifetime: 0.418,
      size: 1.065 * power,
      rotation: 147,
      color: fade(fire, ink, 0.776),
      sizeOverLifetime: [
        [0, 0.14],
        [0.396, 1],
        [1, 1.154],
      ],
      render: paint(sprite('contact_burst'), 0, 1.311),
    }),
    part({
      id: 'after',
      phase: 'impact',
      lifetime: 0.182,
      size: 1.427 * power,
      color: fade(fire, ink),
      render: glow(1.98, 3, sprite('pit_star')),
    }),
  ];
}
export function detonate(
  id: string,
  size: number,
  life: number,
  ink: string,
  fire: string,
  opts: { delay?: number; turn?: number; mask?: string; rise?: Vec3 } = {},
): Emitter {
  return part({
    id,
    phase: 'impact',
    size,
    lifetime: life,
    time: opts.delay ?? 0,
    rotation: opts.turn ?? 0,
    ...(opts.rise ? { velocity: opts.rise } : {}),
    color: gradient([0, fire, 0.838], [0.225, fire, 1], [0.684, ink, 0.631], [1, ink, 0]),
    sizeOverLifetime: [
      [0, 0.037],
      [0.26, 0.662],
      [0.631, 0.93],
      [1, 1.12],
    ],
    render: glow(1.391, 3, sprite(opts.mask ?? 'sky_sparkle')),
  });
}
