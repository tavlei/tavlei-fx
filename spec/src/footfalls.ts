// Play one shot for one point of contact. The fixed point is "to", and
// "from" determines the horizontal heading. A zero-length aim faces +X.
import { defineEffect } from './dsl';
import type { Emitter, Fxir, Vec3 } from './fxir';
import { colors, fade, gradient, solid, part, paint, glow, sprite, sphere, stable, phases } from './layers';
type Ground = 'snow' | 'mud' | 'fox' | 'hoof';
type Step = {
  seed: number;
  element: string;
  chips: [string, string];
  dust: [string, string];
  speed: number;
  width: number;
};
const surfaces: Record<Ground, Step> = {
  snow: {
    seed: 12901,
    element: 'ice',
    chips: ['#d3fffc', '#89c8eb'],
    dust: ['#d8f8ff', '#80a4c2'],
    speed: 1.04,
    width: 1.09,
  },
  mud: {
    seed: 12902,
    element: 'earth',
    chips: ['#d97d2c', '#5a2b1d'],
    dust: ['#d38b4e', '#73362c'],
    speed: 0.83,
    width: 1.08,
  },
  fox: {
    seed: 12903,
    element: 'nature',
    chips: ['#d3eb6c', '#617c30'],
    dust: ['#9eb740', '#6a7044'],
    speed: 0.673,
    width: 0.835,
  },
  hoof: {
    seed: 12904,
    element: 'earth',
    chips: ['#f5c38b', '#87503e'],
    dust: ['#f1c082', '#9b5945'],
    speed: 1.29,
    width: 1.04,
  },
};
type Path = NonNullable<Emitter['offsetOverPhase']>;
const at = ([x, y, z]: Vec3): Path => [[[0, x]], [[0, y]], [[0, z]]];
const shared = { phase: 'impact', anchor: 'target', space: 'local', aim: true } as const;
const duration = 2.06;

function impression(name: Ground, s: Step): Emitter {
  return part({
    ...shared,
    id: 'print',
    lifetime: 2.048,
    size: s.width,
    maxParticles: 1,
    offsetOverPhase: at([0, 0.004, 0]),
    color: gradient([0, '#ffffff', 0.27], [0.048, '#ffffff', 1], [0.715, '#ffffff', 1], [1, '#ffffff', 0]),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/step_' + name + '.mesh.json' },
      texture: sprite('step_' + name),
      blend: 'alpha',
      intensity: 1,
      cull: 'back',
      order: -2,
    },
  });
}

function kick(name: Ground, s: Step, side: number): Emitter {
  const fox = name === 'fox',
    mud = name === 'mud',
    snow = name === 'snow',
    power = s.speed;
  return part({
    ...shared,
    id: side === 1 ? 'near' : 'far',
    time: side === 1 ? 0.015 : 0.065,
    count: fox ? 4 : mud ? 9 : snow ? 13 : 11,
    lifetime: fox ? [0.51, 0.637] : [0.276, 0.409],
    size: fox ? [0.077, 0.14] : mud ? [0.036, 0.085] : [0.021, 0.064],
    shape: sphere(0.043),
    rotation: [-169, 169],
    offsetOverPhase: at([-0.119, 0.046, side * 0.124]),
    speed: [0.21, stable(power * 0.723)],
    velocity: [stable(-0.628 * power), fox ? 0.946 : mud ? 1.32 : 1.54, stable(side * 0.745 * power)],
    gravity: fox ? 3.75 : 10,
    color: fade(s.chips[0], s.chips[1]),
    sizeOverLifetime: [
      [0, 0.24],
      [0.14, 1],
      [0.684, 0.91],
      [1, 0],
    ],
    render: paint(sprite(fox ? 'step_vein' : 'step_fleck'), 1),
  });
}
function powder(name: Ground, s: Step): Emitter {
  const high = name === 'hoof',
    wet = name === 'mud',
    power = s.speed;
  return part({
    ...shared,
    id: 'veil',
    time: 0.035,
    count: wet ? 4 : high ? 9 : 6,
    shape: sphere(0.128),
    offsetOverPhase: at([-0.085, 0.096, 0]),
    lifetime: high ? [0.5, 0.871] : [0.32, 0.618],
    size: high ? [0.126, 0.301] : [0.102, 0.278],
    rotation: [-158, 158],
    speed: [0.092, stable(0.416 * power)],
    velocity: [stable(-0.503 * power), 0.483, 0],
    gravity: 0.69,
    color: gradient(
      [0, s.dust[0], 0],
      [0.132, s.dust[0], wet ? 0.36 : 0.794],
      [0.57, s.dust[1], wet ? 0.18 : 0.49],
      [1, s.dust[1], 0],
    ),
    sizeOverLifetime: [
      [0, 0.21],
      [0.33, 0.82],
      [1, 1.27],
    ],
    render: paint(sprite('step_puff')),
  });
}
function debris(name: Ground, s: Step): Emitter {
  const wet = name === 'mud',
    heavy = name === 'hoof',
    fox = name === 'fox',
    power = s.speed;
  return part({
    ...shared,
    id: 'chunks',
    count: fox ? 5 : heavy ? 11 : 8,
    time: 0.039,
    lifetime: [0.287, 0.461],
    size: heavy ? [0.05, 0.109] : [0.032, 0.081],
    shape: sphere(0.072),
    speed: [0.245, stable(power * 0.845)],
    velocity: [stable(-0.838 * power), wet ? 1.642 : 1.802, 0.075],
    gravity: 10,
    collision: { plane: 'ground', bounce: 0.226, dampen: 0.37, lifetimeLoss: 0.173 },
    rotation3d: [
      [-168, 168],
      [-180, 180],
      [-143, 161],
    ],
    offsetOverPhase: at([-0.096, 0.089, 0]),
    color: fade(s.chips[0], s.chips[1]),
    sizeOverLifetime: [
      [0, 0.46],
      [0.092, 1],
      [0.7, 1],
      [1, 0.018],
    ],
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/step_chip.mesh.json' },
      texture: sprite('step_facets'),
      cull: 'back',
      intensity: 1,
      order: 1,
      blend: 'alpha',
    },
  });
}
function accents(name: Ground, s: Step): Emitter[] {
  if (name === 'mud')
    return [
      part({
        ...shared,
        id: 'seep',
        lifetime: 1.859,
        time: 0.129,
        size: s.width,
        maxParticles: 1,
        offsetOverPhase: at([0, 0.006, 0]),
        color: gradient([0, '#83bcdd', 0], [0.24, '#a3d4e9', 0.86], [0.52, '#7292b4', 0.79], [1, '#73a0b4', 0]),
        render: {
          mode: 'mesh',
          mesh: { file: 'meshes/step_mud.mesh.json' },
          texture: sprite('step_pool'),
          cull: 'back',
          intensity: 1,
          order: -1,
          blend: 'alpha',
        },
      }),
    ];
  if (name === 'hoof') return [];
  const tint = name === 'fox' ? '#fffba1' : '#c7ffff';
  return [
    part({
      ...shared,
      id: 'glint',
      bursts: [
        { count: 4, time: 0.092 },
        { count: 3, time: 0.286 },
      ],
      shape: sphere(0.176),
      offsetOverPhase: at([0.021, 0.169, 0]),
      size: [0.044, 0.087],
      speed: [0.171, 0.383],
      lifetime: [0.24, 0.411],
      velocity: [-0.081, 0.26, 0],
      gravity: 0.59,
      rotation: [-19, 21],
      sizeOverLifetime: [
        [0, 0.01],
        [0.155, 1.04],
        [0.418, 0.54],
        [1, 0],
      ],
      color: solid(tint, 0.877),
      render: glow(1.39, 2, sprite('step_flash')),
    }),
  ];
}
export function footfall(name: Ground): Fxir {
  const s = surfaces[name];
  return defineEffect({
    id: 'movement/' + name + '_print',
    seed: s.seed,
    duration,
    style: 'toon',
    rigView: 'elevated',
    taxonomy: {
      role: 'movement',
      attach: ['unit', 'point'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'mobile',
    },
    phases: phases(['impact', 0.451], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: s.element,
    elements: colors(s.element),
    emitters: [
      impression(name, s),
      powder(name, s),
      kick(name, s, 1),
      kick(name, s, -1),
      debris(name, s),
      ...accents(name, s),
    ],
  });
}
