// Puzzle switches. Use the first pose while idle and the final pose once
// activated. Track positions are metres and rotation values are degrees.
import { defineEffect } from './dsl';
import type { Emitter, Vec3 } from './fxir';
import { colors, fade, flat, glow, part, phases, solid, sphere, sprite, stable, swell, tau } from './layers';

type Kind = 'lever' | 'lily' | 'mirror' | 'door';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;

const settings = {
  lever: {
    id: 'finch_lever',
    seed: 13301,
    element: 'fire',
    yaw: -18,
    touch: 0.183,
    trigger: 0.764,
    ready: 1.457,
    hot: '#fff9b6',
    edge: '#ff7543',
  },
  lily: {
    id: 'lily_plate',
    seed: 13302,
    element: 'nature',
    yaw: 21,
    touch: 0.159,
    trigger: 0.622,
    ready: 1.731,
    hot: '#ffffbd',
    edge: '#fe6693',
  },
  mirror: {
    id: 'sun_mirror',
    seed: 13303,
    element: 'holy',
    yaw: 13,
    touch: 0.116,
    trigger: 1.278,
    ready: 1.666,
    hot: '#d8feff',
    edge: '#59d8ff',
  },
  door: {
    id: 'owl_door',
    seed: 13304,
    element: 'arcane',
    yaw: -19,
    touch: 0.176,
    trigger: 0.841,
    ready: 1.823,
    hot: '#dcfbff',
    edge: '#b77cff',
  },
};
const rad = Math.PI / 180;
const span = 2.9,
  lifetime = 2.966,
  duration = 3;
const zero: Vec3 = [0, 0, 0];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function ease(t: number, start: number, end: number) {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}
const pose = (at: Vec3 = zero, rot: Vec3 = zero): Pose => ({ at, rot });
function turn([x, y, z]: Vec3, yaw: number): Vec3 {
  const a = yaw * rad;
  return [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
}
function constant([x, y, z]: Vec3): Path {
  return [[[0, stable(x)]], [[0, stable(y)]], [[0, stable(z)]]];
}
function animate(track: Track, extra: number[]) {
  const times = [...new Set([...Array.from({ length: 175 }, (_, i) => i / 60), ...extra].map(stable))].sort(
    (a, b) => a - b,
  );
  const poses = times.map(track);
  const path = (name: keyof Pose) =>
    ([0, 1, 2] as const).map((axis) => {
      const out: Path[0] = [];
      for (const [i, p] of poses.entries()) {
        const y = stable(p[name][axis]);
        if (out.length > 1 && out.at(-1)![1] === y && out.at(-2)![1] === y) out.pop();
        out.push([stable(times[i]! / span), y]);
      }
      return out.length === 2 && out[0]![1] === out[1]![1] ? [out[0]!] : out;
    }) as Path;
  return { offsetOverPhase: path('at'), rotation3dOverPhase: path('rot') };
}
const settingsForPart = { phase: 'impact', anchor: 'target', space: 'local' } as const;
function body(kind: Kind, id: string, mesh: string, read: Track, knots: number[] = [], size = 1): Emitter {
  const d = settings[kind];
  return part({
    ...settingsForPart,
    id: 'part_' + id,
    lifetime,
    size,
    maxParticles: 1,
    sizeOverLifetime: [
      [0, 1],
      [1, 1],
    ],
    color: solid('#ffffff'),
    ...animate(read, [d.touch, d.trigger, d.ready, ...knots]),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/switches_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('switches_' + kind),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}

const sides = [-1, 1];
const spring = (t: number, t0: number, omega: number, decay = 5.61) => {
  const s = Math.max(0, t - t0);
  return Math.sin(omega * s) * Math.exp(-s * decay) * (1 - ease(t, 2.42, span));
};

// A small spring loads before the handle snaps to its opposite stop.
// The finch wings and flag react only once the latch has caught.
function pull() {
  const d = settings.lever;
  const rise = (t: number) => 1.562 * ease(t, d.trigger, d.ready) + 0.092 * spring(t, d.ready, 19);
  return [
    body(
      'lever',
      'handle',
      'arm',
      (t) => {
        const angle =
          42 + 5 * ease(t, d.touch, 0.35) - 89 * ease(t, 0.35, d.trigger) - 6 * spring(t, d.trigger, 24, 9);
        return pose([0, 0.887, 0], [0, d.yaw, angle]);
      },
      [0.35],
    ),
    ...sides.map((s) =>
      body(
        'lever',
        s < 0 ? 'left' : 'right',
        'wing',
        (t) => {
          const roll = -33 + 52 * ease(t, d.trigger, 1.127) + 13 * spring(t, 1.127, 17, 5);
          return pose(turn([s * 0.259, 0.864, 0.415], d.yaw), [0, d.yaw + (s < 0 ? 180 : 0), roll]);
        },
        [1.127],
      ),
    ),
    ...['lower', 'upper'].map((tube, i) =>
      body('lever', tube, tube, (t) => {
        const y = (i === 0 ? 0.749 : 0.83) + ((i + 1) * rise(t)) / 3;
        return pose(turn([0, y, -0.581], d.yaw), [0, d.yaw, 0]);
      }),
    ),
    body('lever', 'flag', 'flag', (t) => {
      const y = 0.937 + rise(t);
      return pose(turn([0, y, -0.581], d.yaw), [0, d.yaw + 12 * spring(t, d.ready, 11), 0]);
    }),
  ];
}
function bloom() {
  const d = settings.lily;
  const floor = (t: number) =>
    0.827 - 0.328 * ease(t, d.touch, d.trigger) - 0.016 * spring(t, d.trigger, 31, 9);
  return [
    body('lily', 'pad', 'pad', (t) => pose([0, floor(t), 0], [0, d.yaw, 0])),
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = d.yaw + 45 * i;
      const start = 0.396 + (i % 2) * 0.141,
        end = 1.214 + (i % 2) * 0.097;
      return body(
        'lily',
        'leaf_' + i,
        'petal',
        (t) => {
          const roll = -3 - (58 - (i % 2) * 7) * ease(t, start, end) - 4 * spring(t, end, 12, 4.4);
          return pose(turn([0.411, floor(t) + 0.112, 0], angle), [0, angle, roll]);
        },
        [start, end],
      );
    }),
    body('lily', 'stamens', 'pollen', (t) =>
      pose([0, floor(t) + 0.146, 0], [0, d.yaw + 45 * ease(t, d.trigger, d.ready), 0]),
    ),
    body(
      'lily',
      'heart',
      'seed',
      (t) => {
        const h = 0.654 + 1.028 * ease(t, d.trigger, d.ready) + 0.179 * spring(t, d.ready, 8.04, 3.4);
        return pose(
          [0, floor(t) + h, 0],
          [0, d.yaw + 166 * ease(t, 0.5, d.ready), -8 * spring(t, 1.67, 9.17, 3.6)],
        );
      },
      [0.5, 1.67],
    ),
  ];
}
function align() {
  const d = settings.mirror;
  const yaw = (t: number) => d.yaw - 84 + 84 * ease(t, d.touch, d.trigger) + 3 * spring(t, d.trigger, 21, 8);
  const centre: Vec3 = [0, 1.761, 0];
  return [
    body('mirror', 'glass', 'disk', (t) => pose(centre, [0, yaw(t), 0])),
    body(
      'mirror',
      'rim',
      'wheel',
      (t) => pose(centre, [0, yaw(t), -30 + 30 * ease(t, 0.889, d.ready) + 3 * spring(t, d.ready, 24)]),
      [0.889],
    ),
    body(
      'mirror',
      'compass',
      'needle',
      (t) =>
        pose(turn([0, centre[1], 0.287], yaw(t)), [
          0,
          yaw(t),
          -113 + 113 * ease(t, 0.269, d.trigger) + 17 * spring(t, d.trigger, 14, 5),
        ]),
      [0.269],
    ),
  ];
}
function unseal() {
  const d = settings.door;
  return [
    ...sides.map((s, i) => {
      const name = s < 0 ? 'west' : 'east',
        start = d.trigger + 0.072 * i;
      return body(
        'door',
        name,
        name,
        (t) => {
          const swing = 78 * ease(t, start, d.ready) + 2.32 * spring(t, d.ready, 16, 6.7);
          return pose(turn([s * 0.826, 1.036, 0.172], d.yaw), [0, d.yaw + s * swing, 0]);
        },
        [start],
      );
    }),
    body('door', 'lock', 'seal', (t) => {
      const lift = 1.161 + 1.279 * ease(t, d.touch, d.trigger) + 0.043 * spring(t, d.trigger, 23, 9);
      return pose(turn([0, lift, 0.646], d.yaw), [0, d.yaw, 0]);
    }),
  ];
}

// All three times are real bursts. Exporters recover those same markers
// from compiled FXIR so gameplay can follow the animation on slow frames.
function signals(kind: Kind): Emitter[] {
  const d = settings[kind];
  const hit: Record<Kind, Vec3> = {
    lever: [0.837, 1.803, 0.127],
    lily: [0, 0.58, 0.86],
    mirror: [-0.438, 1.833, 0.273],
    door: [0, 2.437, 0.934],
  };
  const finish: Record<Kind, Vec3> = {
    lever: [-0.174, 2.262, -0.474],
    lily: [0, 2.229, 0.206],
    mirror: [0.279, 2.004, 0.378],
    door: [0, 2.434, 0.955],
  };
  const p = turn(hit[kind], d.yaw),
    light = turn(finish[kind], d.yaw);
  const centre = (v: Vec3) => constant(turn(v, d.yaw));
  const out: Emitter[] = [
    part({
      ...settingsForPart,
      id: 'shade',
      size: kind === 'door' ? 4.344 : 3.892,
      maxParticles: 1,
      lifetime,
      offsetOverPhase: constant([0, 0.005, 0]),
      color: solid('#160e26', 0.856),
      render: flat(sprite('switches_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'touch',
      time: d.touch,
      size: 1.23,
      maxParticles: 1,
      lifetime: 0.451,
      offsetOverPhase: centre(
        kind === 'door' ? [0, 1.162, 0.922] : kind === 'lever' ? [-0.818, 1.786, 0.122] : [0, 0.278, 0.982],
      ),
      sizeOverLifetime: [
        [0, 0.042],
        [0.23, 1],
        [1, 0.278],
      ],
      color: swell(d.hot, d.edge, 0.801),
      render: glow(1.13, 2, sprite('switches_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'trigger',
      time: d.trigger,
      size: kind === 'lily' ? 1.847 : 1.147,
      maxParticles: 1,
      lifetime: 0.628,
      offsetOverPhase: constant(p),
      color: swell(d.hot, d.edge, 0.935),
      sizeOverLifetime: [
        [0, 0.135],
        [0.151, 1],
        [0.6, 0.422],
        [1, 0.044],
      ],
      render: glow(1.281, 2, sprite('switches_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'ring',
      time: d.trigger,
      size: kind === 'mirror' ? 3.104 : 3.055,
      lifetime: 0.62,
      maxParticles: 1,
      offsetOverPhase: constant([0, 0.013, 0]),
      sizeOverLifetime: [
        [0, 0.521],
        [0.562, 0.933],
        [1, 1.146],
      ],
      color: fade(d.hot, d.edge, 0.76),
      render: { ...flat(sprite('switches_ripple'), -2), blend: 'additive' },
    }),
    part({
      ...settingsForPart,
      id: 'ready',
      time: d.ready,
      size: 0.851,
      maxParticles: 1,
      lifetime: 0.783,
      offsetOverPhase: constant(light),
      color: swell(d.hot, d.edge, 0.894),
      rotation: [-0.05, 12.37],
      sizeOverLifetime: [
        [0, 0.104],
        [0.276, 1],
        [0.731, 0.247],
        [1, 0.115],
      ],
      render: glow(1.163, 4, sprite('switches_glint')),
    }),
  ];
  for (const [i, s] of sides.entries()) {
    const feet = kind === 'lily' || kind === 'door';
    out.push(
      part({
        ...settingsForPart,
        id: 'sparks_' + i,
        time: d.trigger,
        offsetOverPhase: feet ? centre([s * (kind === 'lily' ? 0.716 : 1.185), 0.66, 0.352]) : constant(p),
        count: 11,
        lifetime: [0.284, 0.558],
        speed: [0.154, feet ? 0.764 : 1.145],
        shape: sphere(0.073),
        gravity: feet ? 4.318 : 6.926,
        velocity: turn([s * (feet ? 0.278 : 0.612), feet ? 1.844 : 0.939, 0.279], d.yaw),
        rotation: [-177, 171],
        size: [0.052, 0.125],
        sizeOverLifetime: [
          [0, 0.431],
          [0.251, 1],
          [0.732, 0.593],
          [1, 0.017],
        ],
        color: fade(d.hot, d.edge, 0.946),
        render: glow(1.135, 3, sprite('switches_spark')),
      }),
    );
  }
  if (kind === 'mirror') {
    // Catch a moving highlight on the glass after it faces the player.
    for (let i = 0; i < 7; i++) {
      const v = i / 6;
      out.push(
        part({
          ...settingsForPart,
          id: 'sweep_' + i,
          time: stable(d.trigger + v * (d.ready - d.trigger)),
          offsetOverPhase: centre([-0.452 + 0.862 * v, 1.628 + 0.354 * v, 0.318]),
          size: 0.321 + 0.287 * Math.sin(Math.PI * v),
          lifetime: 0.196,
          maxParticles: 1,
          color: swell(d.hot, d.edge, 0.92),
          render: glow(1.234, 4, sprite('switches_glint')),
        }),
      );
    }
  } else
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + 0.25,
        r = kind === 'door' ? 0.462 : kind === 'lever' ? 0.36 : 0.546;
      out.push(
        part({
          ...settingsForPart,
          id: 'glint_' + i,
          time: stable(d.ready + 0.072 * i),
          lifetime: [0.352, 0.493],
          maxParticles: 1,
          offsetOverPhase: constant([
            light[0] + r * Math.cos(a),
            light[1] + r * 0.728 * Math.sin(a),
            light[2] + 0.085,
          ]),
          size: 0.143 + (i % 3) * 0.05,
          sizeOverLifetime: [
            [0, 0.081],
            [0.428, 1],
            [1, 0.009],
          ],
          velocity: [0, 0.36, 0],
          rotation: [-24, 23],
          color: swell(d.hot, d.edge, 0.942),
          render: glow(1.202, 4, sprite('switches_glint')),
        }),
      );
    }
  return out;
}
export function switches(kind: Kind) {
  const d = settings[kind];
  const parts = { lever: pull, lily: bloom, mirror: align, door: unseal };
  return defineEffect({
    id: 'spawn/' + d.id,
    style: 'toon',
    seed: d.seed,
    duration,
    rigView: 'elevated',
    taxonomy: {
      role: 'spawn',
      attach: ['unit', 'point'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'pc',
    },
    phases: phases(['impact', span], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [
      body(kind, 'base', 'base', () => pose(zero, [0, d.yaw, 0])),
      ...parts[kind](),
      ...signals(kind),
    ],
  });
}
