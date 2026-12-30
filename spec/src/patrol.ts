// A hit reaction followed by one complete patrol loop. Every part starts,
// recovers and finishes in the same pose, up to whole turns of an axle.
import { defineEffect } from './dsl';
import type { Emitter, Vec3 } from './fxir';
import {
  colors,
  fade,
  flat,
  glow,
  paint,
  part,
  phases,
  solid,
  sphere,
  sprite,
  stable,
  swell,
  tau,
} from './layers';

type Kind = 'crab' | 'puff' | 'ram' | 'snail';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;

const settings = {
  crab: {
    name: 'clack_crab',
    seed: 13601,
    element: 'water',
    yaw: -19,
    pulse: 0.217,
    hot: '#efffff',
    edge: '#30e9ea',
  },
  puff: {
    name: 'puffer_blimp',
    seed: 13602,
    element: 'wind',
    yaw: 34,
    pulse: 0.301,
    hot: '#fdffe8',
    edge: '#9cf9dc',
  },
  ram: {
    name: 'spring_ram',
    seed: 13603,
    element: 'physical',
    yaw: -31,
    pulse: 0.443,
    hot: '#fff6c2',
    edge: '#ff9849',
  },
  snail: {
    name: 'copper_snail',
    seed: 13604,
    element: 'nature',
    yaw: 39,
    pulse: 0.526,
    hot: '#fffdd9',
    edge: '#8eff4e',
  },
};
const recovered = 1.7;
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

const sides = [-1, 1] as const;
const add = ([x, y, z]: Vec3, [u, v, w]: Vec3): Vec3 => [x + u, y + v, z + w];
const scale = ([x, y, z]: Vec3, k: number): Vec3 => [x * k, y * k, z * k];
const pitch = ([x, y, z]: Vec3, a: number): Vec3 => [
  x,
  y * Math.cos(a * rad) - z * Math.sin(a * rad),
  y * Math.sin(a * rad) + z * Math.cos(a * rad),
];
// Express local pitch below a fixed yaw in FXIR's intrinsic XYZ order.
// Mirrored parts use an extra half-turn, leaving the attachment in place.
function facing(yaw: number, tilt = 0, roll = 0, flip = false): Vec3 {
  const a = yaw * rad,
    b = tilt * rad;
  const x = Math.atan2(Math.sin(b), Math.cos(a) * Math.cos(b));
  const y = Math.asin(Math.sin(a) * Math.cos(b));
  const z = Math.atan2(-Math.sin(a) * Math.sin(b), Math.cos(a));
  return [x / rad, y / rad + (flip ? 180 : 0), (flip ? -z : z) / rad + roll];
}

const patrolPhase = (t: number) => clamp((t - recovered) / (span - recovered));
const circle = (t: number) => tau * patrolPhase(t);
function recoil(t: number, frequency: number, damping: number, start = 0) {
  const u = Math.max(0, t - start);
  return Math.sin(frequency * u) * Math.exp(-damping * u) * (1 - ease(t, 1.227, 1.641));
}
function body(
  kind: Kind,
  id: string,
  read: Track,
  mesh = id.replace(/_\d+$/, ''),
  growth?: (t: number) => number,
): Emitter {
  const k = [0, settings[kind].pulse, recovered, span];
  const sizeOverLifetime: NonNullable<Emitter['sizeOverLifetime']> = growth
    ? Array.from({ length: 175 }, (_, i) => [stable(i / 60 / lifetime), stable(growth(i / 60))])
    : [[0, 1]];
  sizeOverLifetime.push([1, 1]);
  return part({
    ...settingsForPart,
    id: 'part_' + id,
    size: 1,
    lifetime,
    maxParticles: 1,
    color: solid('#ffffff'),
    sizeOverLifetime,
    ...animate(read, k),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/patrol_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('patrol_' + kind),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}
type Target = { parts: Emitter[]; hit: Vec3; edge: Vec3 };
const roll = ([x, y, z]: Vec3, a: number): Vec3 => [
  x * Math.cos(a * rad) - y * Math.sin(a * rad),
  x * Math.sin(a * rad) + y * Math.cos(a * rad),
  z,
];

function scuttle(): Target {
  const { yaw, pulse } = settings.crab;
  const step = (t: number) => Math.sin(circle(t));
  const tuck = (t: number) => ease(t, 0, pulse) * (1 - ease(t, 0.432, 0.874));
  const offset = (t: number): Vec3 => [0.088 * step(t), 0, -0.294 * recoil(t, 8.128, 3.71)];
  const shoulder = (t: number): Vec3 =>
    add([0, 0.843 - 0.088 * tuck(t) + 0.052 * step(t) ** 2, 0], offset(t));
  const parts = [body('crab', 'body', (t) => pose(turn(shoulder(t), yaw), [0, yaw, 0]))];
  for (const [i, s] of sides.entries()) {
    parts.push(
      body('crab', 'claw_' + i, (t) => {
        const angle = -36 + 54 * tuck(t) - 18 * recoil(t, 17.291, 5.31, 0.444) + s * 14 * step(t);
        return pose(turn(add(shoulder(t), [s * 0.727, 0.052, 0.775]), yaw), facing(yaw, 0, angle, s < 0));
      }),
    );
    for (let j = 0; j < 3; j++) {
      // Opposite legs alternate. A supporting leg never rotates below
      // the plane. The lifted tripod moves against the shell's sway.
      const sign = s * (j === 1 ? -1 : 1);
      parts.push(
        body('crab', 'leg_' + (3 * i + j), (t) => {
          const up = Math.max(0, sign * step(t));
          const at: Vec3 = [s * 0.594 + 0.088 * step(t) * up, 0.638, (j - 1) * 0.312 + offset(t)[2]];
          return pose(turn(at, yaw), facing(yaw + s * (1 - j) * 13.8, 0, 17.48 * up, s < 0));
        }),
      );
    }
  }
  return {
    parts,
    hit: turn(add(shoulder(0), [0, 0.018, 0.8075]), yaw),
    edge: turn(add(shoulder(pulse), [0, 0.643, 0.812]), yaw),
  };
}

function inflate(): Target {
  const { yaw, pulse } = settings.puff;
  const size = (t: number) =>
    1 + 0.263 * ease(t, 0, pulse) * (1 - ease(t, 0.37, 0.956)) + 0.052 * recoil(t, 14.221, 3.78, 0.748);
  const pos = (t: number): Vec3 => [
    0.114 * Math.sin(circle(t)),
    1.582 + 0.099 * Math.sin(2 * circle(t)) - 0.287 * recoil(t, 9.52, 3.226),
    -0.268 * recoil(t, 7.52, 2.87),
  ];
  const axis = (t: number): number => -23 * recoil(t, 10.385, 2.861) + 5.56 * Math.sin(circle(t));
  const joint = (t: number, p: Vec3) => turn(add(pos(t), pitch(scale(p, size(t)), axis(t))), yaw);
  const parts = [
    body('puff', 'body', (t) => pose(turn(pos(t), yaw), facing(yaw, axis(t))), 'body', size),
    body('puff', 'basket', (t) =>
      pose(joint(t, [0, -0.501, 0]), facing(yaw, 22 * recoil(t, 8.009, 2.12) + 5.72 * Math.sin(circle(t)))),
    ),
    body('puff', 'fan', (t) =>
      pose(joint(t, [0, 0, -1.214]), facing(yaw, axis(t), 360 * ease(t, 0, 1.61) + 720 * patrolPhase(t))),
    ),
  ];
  for (const [i, s] of sides.entries()) {
    parts.push(
      body('puff', 'fin_' + i, (t) => {
        const flap = 26 * Math.sin(circle(t) * 2) - 51 * recoil(t, 16.714, 2.73);
        return pose(joint(t, [s * 0.737, 0.096, -0.217]), facing(yaw, axis(t), flap, s < 0));
      }),
    );
  }
  for (const [i, a] of [-123, -72, -37, 0, 37, 72, 123].entries()) {
    parts.push(
      body('puff', 'spike_' + i, (t) => {
        const at = roll([0, 0.636, 0], a);
        at[0] *= 1.145;
        const bend = Math.sign(a || 1) * (0.256 - (size(t) - 1)) * 233;
        return pose(joint(t, at), facing(yaw, axis(t), a + bend));
      }),
    );
  }
  return { parts, hit: joint(0, [0, -0.007, 1.0265]), edge: joint(pulse, [0, 0.996, 0]) };
}

function ram(): Target {
  const { yaw, pulse } = settings.ram;
  const rollBack = (t: number) => -0.458 * recoil(t, 6.505, 2.891) + 0.105 * Math.sin(circle(t));
  const cart = (t: number): Vec3 => [0, 0.388, rollBack(t)];
  const z = (t: number) =>
    0.514 -
    0.322 * ease(t, 0, 0.162) +
    0.609 * ease(t, 0.163, pulse) -
    0.287 * ease(t, pulse, 0.904) +
    0.13 * recoil(t, 21.774, 5.101, pulse);
  const face = (t: number) => turn(add(cart(t), [0, 0.843, z(t)]), yaw);
  const parts = [
    body('ram', 'cart', (t) => pose(turn(cart(t), yaw), [0, yaw, 0])),
    body('ram', 'head', (t) =>
      pose(face(t), facing(yaw, 0, -8 * recoil(t, 12.836, 3.413) + 3.41 * Math.sin(circle(t) * 2))),
    ),
  ];
  for (let i = 0; i < 4; i++) {
    const s = sides[i % 2]!,
      d = i < 2 ? -1 : 1;
    parts.push(
      body('ram', 'wheel_' + i, (t) =>
        pose(turn(add(cart(t), [s * 0.721, 0, d * 0.506]), yaw), [
          0,
          yaw + 90 * s,
          s * (rollBack(t) / (0.387 * rad) + 360 * patrolPhase(t)),
        ]),
      ),
    );
    parts.push(
      body(
        'ram',
        'spring_' + i,
        (t) => {
          const extension = -0.148 + ((z(t) + 0.01) * (i + 1)) / 4;
          return pose(turn(add(cart(t), [0, 0.843, extension]), yaw), [0, yaw, 0]);
        },
        'springs',
      ),
    );
  }
  return {
    parts,
    hit: add(face(0), turn([0, -0.222, 0.8605], yaw)),
    edge: add(face(pulse), turn([0, -0.222, 0.8605], yaw)),
  };
}

function withdraw(): Target {
  const { yaw, pulse } = settings.snail;
  const hide = (t: number) => ease(t, 0, 0.176) * (1 - ease(t, 0.591, 1.156));
  const crawl = (t: number) => Math.sin(circle(t));
  const root = (t: number): Vec3 => [0, 0, -0.27 * recoil(t, 7.13, 2.73) + 0.086 * crawl(t)];
  const shell = (t: number): Vec3 =>
    add(root(t), [0, 1.154 + 0.078 * crawl(t) ** 2 + 0.091 * recoil(t, 13.482, 4.832), -0.348]);
  const at = (t: number): Vec3 =>
    add(root(t), [
      0,
      0.839 - 0.047 * hide(t) + 0.084 * crawl(t),
      0.895 - 0.595 * hide(t) + 0.237 * recoil(t, 13.101, 4.77, 0.863),
    ]);
  const retract = (t: number) => 1 - 0.701 * hide(t);
  const parts = [
    body('snail', 'boot', (t) => pose(turn(root(t), yaw), [0, yaw, 0])),
    body('snail', 'shell', (t) =>
      pose(turn(shell(t), yaw), facing(yaw, -13 * recoil(t, 12.74, 3.014) + 6 * crawl(t))),
    ),
    body('snail', 'face', (t) => pose(turn(at(t), yaw), [0, yaw, 0]), 'face', retract),
  ];
  for (const [i, s] of sides.entries()) {
    const eyes = (t: number) =>
      1 - 0.986 * ease(t, 0, 0.128) * (1 - ease(t, 0.751 + 0.164 * i, 1.079 + 0.201 * i));
    parts.push(
      body(
        'snail',
        'eye_' + i,
        (t) => {
          const p = add(at(t), scale([s * 0.23, 0.301, 0], retract(t)));
          return pose(
            turn(p, yaw),
            facing(yaw, -4 - 12 * crawl(t), -s * (12 + 22 * recoil(t, 22.174, 4.59, 0.982 + 0.166 * i))),
          );
        },
        'eye',
        eyes,
      ),
    );
  }
  return {
    parts,
    hit: turn(add(at(0), [0, -0.079, 0.5535]), yaw),
    edge: turn(add(shell(pulse), [-0.579, 0, 0.057]), yaw),
  };
}

export function patrol(kind: Kind) {
  const d = settings[kind];
  const { parts, hit, edge } = { crab: scuttle, puff: inflate, ram, snail: withdraw }[kind]();
  const extras: Emitter[] = [
    part({
      ...settingsForPart,
      id: 'shade',
      lifetime,
      size: kind === 'puff' ? 2.43 : 3.897,
      maxParticles: 1,
      offsetOverPhase: constant([0, 0.006, 0]),
      color: solid('#160d28', kind === 'puff' ? 0.624 : 0.904),
      render: flat(sprite('patrol_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'contact',
      lifetime: 0.357,
      size: 1.51,
      maxParticles: 1,
      offsetOverPhase: constant(hit),
      color: fade(d.hot, d.edge, 0.946),
      sizeOverLifetime: [
        [0, 0.44],
        [0.179, 1],
        [0.766, 0.319],
        [1, 0.08],
      ],
      render: glow(1.44, 3, sprite('patrol_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'rim',
      lifetime: 0.503,
      size: 1.663,
      maxParticles: 1,
      offsetOverPhase: constant(hit),
      sizeOverLifetime: [
        [0, 0.214],
        [0.44, 0.837],
        [1, 1.199],
      ],
      color: fade(d.hot, d.edge, 0.849),
      render: glow(1.047, 2, sprite('patrol_pulse')),
    }),
    part({
      ...settingsForPart,
      id: 'accent',
      time: d.pulse,
      lifetime: 0.413,
      size: 0.773,
      maxParticles: 1,
      offsetOverPhase: constant(edge),
      color: swell(d.hot, d.edge, 0.953),
      sizeOverLifetime: [
        [0, 0.152],
        [0.267, 1],
        [1, 0.112],
      ],
      rotation: [-12, 18],
      render: glow(1.21, 3, sprite('patrol_star')),
    }),
    part({
      ...settingsForPart,
      id: 'recovered',
      time: recovered,
      lifetime: 0.278,
      size: 0.549,
      maxParticles: 1,
      offsetOverPhase: constant(hit),
      color: swell(d.hot, d.edge, 0.774),
      sizeOverLifetime: [
        [0, 0.104],
        [0.215, 1],
        [1, 0.016],
      ],
      render: glow(1.101, 3, sprite('patrol_star')),
    }),
  ];
  for (const [i, s] of sides.entries()) {
    extras.push(
      part({
        ...settingsForPart,
        id: 'sparks_' + i,
        lifetime: [0.319, 0.734],
        count: 11,
        offsetOverPhase: constant(hit),
        shape: sphere(0.095),
        speed: [0.299, 1.377],
        gravity: 5.692,
        velocity: turn([s * 1.048, 1.087, 0.18], d.yaw),
        size: [0.057, 0.142],
        rotation: [-180, 175],
        sizeOverLifetime: [
          [0, 0.546],
          [0.216, 1],
          [0.721, 0.687],
          [1, 0.09],
        ],
        color: fade(d.hot, d.edge, 0.891),
        render: glow(1.242, 3, sprite('patrol_chip')),
      }),
    );
    const from = kind === 'ram' ? turn([s * 0.631, 0.206, 0.53], d.yaw) : edge;
    extras.push(
      part({
        ...settingsForPart,
        id: 'scatter_' + i,
        time: d.pulse,
        lifetime: [0.259, 0.524],
        count: 9,
        offsetOverPhase: constant(from),
        shape: sphere(0.182),
        speed: [0.531, 1.172],
        gravity: 6.481,
        velocity: turn([s * 1.188, kind === 'puff' ? 0.33 : 1.442, -0.085], d.yaw),
        size: [0.074, 0.149],
        rotation: [-159, 172],
        sizeOverLifetime: [
          [0, 0.507],
          [0.243, 1],
          [0.77, 0.68],
          [1, 0.017],
        ],
        color: fade(d.edge, d.hot, 0.931),
        render: paint(sprite(kind === 'ram' || kind === 'snail' ? 'patrol_chip' : 'patrol_dot'), 1, 1.083),
      }),
    );
  }
  return defineEffect({
    id: 'impact/' + d.name,
    style: 'toon',
    duration,
    seed: d.seed,
    rigView: 'elevated',
    taxonomy: {
      role: 'impact',
      attach: ['point', 'unit'],
      lifecycle: 'one_shot',
      intensity: 'damage',
      perf: 'pc',
    },
    phases: phases(['impact', span], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [...parts, ...extras],
  });
}
