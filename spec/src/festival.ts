// Coordinates are metres in the stall frame (+Z toward the customer).
// Sample in local seconds, then write ordinary FXIR curves. Three clips
// can meet on the built, prepared and cleared poses.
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
} from './layers';

type Kind = 'waffle' | 'ice' | 'bao' | 'corn';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
type Key = [number, number];
const settings = {
  waffle: {
    id: 'waffle_roost',
    element: 'fire',
    yaw: -24,
    seed: 13701,
    action: 1.247,
    hot: '#fff7ba',
    edge: '#ff962e',
    roof: 1.772,
  },
  ice: {
    id: 'snow_cone',
    element: 'ice',
    yaw: 29,
    seed: 13702,
    action: 1.517,
    hot: '#e0ffff',
    edge: '#68d8ff',
    roof: 1.804,
  },
  bao: {
    id: 'panda_steamer',
    element: 'wind',
    yaw: -17,
    seed: 13703,
    action: 1.171,
    hot: '#fffdd8',
    edge: '#bded76',
    roof: 1.791,
  },
  corn: {
    id: 'popcorn_parade',
    element: 'nature',
    yaw: 21,
    seed: 13704,
    action: 1.456,
    hot: '#ffffba',
    edge: '#ffbf53',
    roof: 2.019,
  },
};
const built = 0.848,
  ready = 2.477,
  collect = 3.064,
  reset = 3.58;
const span = 3.7,
  lifetime = 3.759,
  duration = 3.8;
const rad = Math.PI / 180;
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
  const times = [...new Set([...Array.from({ length: 223 }, (_, i) => i / 60), ...extra].map(stable))].sort(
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

const add = ([x, y, z]: Vec3, [u, v, w]: Vec3): Vec3 => [x + u, y + v, z + w];
const mul = ([x, y, z]: Vec3, k: number): Vec3 => [x * k, y * k, z * k];
function roll([x, y, z]: Vec3, a: number): Vec3 {
  const s = Math.sin(a * rad),
    c = Math.cos(a * rad);
  return [x * c - y * s, x * s + y * c, z];
}
// Local hinge rotation composed with the heading, in intrinsic XYZ order.
function pitch(yaw: number, tilt: number): Vec3 {
  const a = yaw * rad,
    b = tilt * rad;
  return [
    Math.atan2(Math.sin(b), Math.cos(a) * Math.cos(b)) / rad,
    Math.asin(Math.sin(a) * Math.cos(b)) / rad,
    Math.atan2(-Math.sin(a) * Math.sin(b), Math.cos(a)) / rad,
  ];
}
function sample(keys: Key[], t: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (t <= b[0]) return a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]));
    a = b;
  }
  return a[1];
}
const ground: Key[] = [
  [0, 0],
  [0.117, 0.43],
  [0.248, 1.043],
  [0.341, 0.986],
  [0.415, 1],
];
const roof: Key[] = [
  [0, 0],
  [0.197, 0],
  [0.388, 0.699],
  [0.563, 1.029],
  [0.71, 0.998],
  [built, 1],
];
const tool: Key[] = [
  [0, 0],
  [0.377, 0],
  [0.592, 0.904],
  [0.689, 1.033],
  [0.785, 0.988],
  [built, 1],
];
const lift = (t: number) =>
  [
    0,
    0.184 * ease(t, ready + 0.127, 2.934) + 0.321 * ease(t, 2.951, collect + 0.168),
    0.14 * ease(t, ready + 0.118, 2.946) + 0.379 * ease(t, 2.937, collect + 0.168),
  ] as Vec3;
const take: Key[] = [
  [ready, 1],
  [2.964, 1],
  [collect, 0.799],
  [collect + 0.176, 0],
];
function serving(grow: Key[]): Key[] {
  return [[0, 0], ...grow, ...take];
}
function damp(t: number, from: number, duration: number, freq: number) {
  const k = clamp((t - from) / duration);
  return Math.sin(k * freq) * (1 - k) ** 2;
}
function hop(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a));
  return 4 * u * (1 - u);
}

// Apply one uniform scale to the mechanism, particles and gravity.
function inMetres(e: Emitter): Emitter {
  const k = 0.916;
  const scalar = (v: number) => stable(k * v);
  const vector = (v: Vec3) => v.map(scalar) as Vec3;
  const range = (v: Emitter['size']): Emitter['size'] =>
    typeof v === 'number' ? scalar(v) : [scalar(v[0]), scalar(v[1])];
  return {
    ...e,
    offsetOverPhase: e.offsetOverPhase!.map((axis) => axis.map(([t, v]) => [t, scalar(v)])) as Path,
    size: e.render.mode === 'mesh' ? 1 : range(e.size),
    speed: range(e.speed),
    ...(e.render.mode === 'mesh'
      ? { sizeOverLifetime: e.sizeOverLifetime!.map(([t, v]) => [t, scalar(v)] as [number, number]) }
      : {}),
    ...(e.gravity !== undefined ? { gravity: scalar(e.gravity) } : {}),
    ...(e.velocity ? { velocity: vector(e.velocity) } : {}),
    ...(e.shape.type === 'sphere' ? { shape: sphere(scalar(e.shape.radius)) } : {}),
  };
}
export function festival(kind: Kind) {
  const d = settings[kind];
  const local = (p: Vec3) => turn(p, d.yaw);
  const held = (p: Vec3, angle = 0) => pose(local(p), [0, d.yaw, angle]);
  // A hard cut to the hidden food position is only allowed at zero scale.
  // Match even the hidden nodes on both sides of each clip boundary.
  const carry = (p: Vec3, t: number) => held(add(p, mul(lift(t), 1 - ease(t, 3.267, reset))));
  function body(id: string, mesh: string, track: Track, keys: Key[] = tool, knots: number[] = []) {
    const extra = [built, d.action, ready, collect, reset, ...keys.map(([s]) => s), ...knots];
    const motion = animate(track, extra);
    return part({
      ...settingsForPart,
      id: 'part_' + id,
      lifetime,
      size: 1,
      maxParticles: 1,
      ...motion,
      sizeOverLifetime: [...keys.map(([s, k]): Key => [stable(s / lifetime), k]), [1, keys.at(-1)![1]]],
      color: solid('#ffffff'),
      render: {
        mode: 'mesh',
        mesh: { file: 'meshes/festival_' + kind + '_' + mesh + '.mesh.json' },
        texture: sprite('festival_' + kind),
        blend: 'opaque',
        cull: 'back',
        intensity: 1,
      },
    });
  }
  const frame = (t: number) =>
    pose(
      local([
        0,
        d.roof + 0.226 * (1 - ease(t, 0.344, 0.66)) + 0.076 * damp(t, 0.66, built - 0.66, 10.5),
        -0.436,
      ]),
      [0, d.yaw, 0],
    );
  const parts = [
    body('counter', 'counter', () => held(zero), ground),
    body('roof', 'roof', frame, roof, [0.66]),
  ];
  const extras: Emitter[] = [];
  function steam(
    id: string,
    origin: Vec3,
    start: number,
    color: string,
    count: number,
    side: number,
    strength = 1,
  ) {
    extras.push(
      part({
        ...settingsForPart,
        id,
        time: start,
        lifetime: [0.38, 0.673],
        count,
        size: [0.163 * strength, 0.341 * strength],
        offsetOverPhase: constant(local(origin)),
        shape: sphere(0.074),
        rotation: [-160, 175],
        speed: [0.019, 0.215],
        velocity: local([side * 0.471, 0.904 * strength, 0.337]),
        sizeOverLifetime: [
          [0, 0.173],
          [0.281, 0.826],
          [1, 1.976],
        ],
        color: swell('#fffadf', color, 0.778),
        render: paint(sprite('festival_steam'), 1, 1.031),
      }),
    );
  }
  let source: Vec3, plate: Vec3;
  if (kind === 'waffle') {
    const pivot: Vec3 = [0, 0.976, 0.223];
    const center: Vec3 = [0, 0.956, 0.728];
    plate = center;
    source = [0, 1.071, 0.934];
    const open = (t: number) => ease(t, d.action, 1.718) * (1 - ease(t, 3.067, 3.411));
    parts.push(
      body(
        'iron',
        'iron',
        (t) => {
          const a = -67.6 * open(t) - 4.11 * damp(t, 1.718, 0.55, 13) - 2.81 * hop(t, 3.411, reset);
          return pose(local(pivot), pitch(d.yaw, a));
        },
        tool,
        [1.718, 3.067, 3.411],
      ),
    );
    parts.push(
      body(
        'cake',
        'cake',
        (t) => carry(center, t),
        serving([
          [1.283, 0],
          [1.402, 0.62],
          [1.612, 1.032],
          [1.708, 1],
        ]),
      ),
    );
    const corner: Vec3 = [0.032, 1.116, 0.753];
    parts.push(
      body(
        'butter',
        'butter',
        (t) => {
          const h = 0.454 * (1 - ease(t, 1.701, 2.042)) + 0.095 * hop(t, 2.042, 2.242);
          const f = ease(t, built, 1.58) * (1 - ease(t, 3.274, reset));
          const p = carry(add(corner, [0.219 * h * f, h * f, 0.06 * h * f]), t);
          p.rot[2] = -32 * h * f;
          return p;
        },
        serving([
          [1.731, 0],
          [1.927, 1],
          [2.042, 1],
          [2.093, 1.098],
          [2.22, 1],
        ]),
        [2.242],
      ),
    );
    for (const side of [-1, 1])
      steam(side < 0 ? 'warm_l' : 'warm_r', [side * 0.359, 1.041, 0.779], 1.312, '#ffc77b', 10, side);
  } else if (kind === 'ice') {
    const slide = (t: number) => ease(t, 1.816, 2.128) * (1 - ease(t, 3.294, reset));
    const top = (t: number): Vec3 => [0, 0.911, 0.465 + 0.557 * slide(t)];
    plate = top(ready);
    source = [0, 1.513, 0.469];
    const fall = (t: number) => ease(t, 1.002, 1.232) * (1 - ease(t, 1.299, 1.841));
    parts.push(
      body(
        'blade',
        'blade',
        (t) => {
          const spin = 720 * ease(t, 1.102, 1.892);
          return pose(local([0, 1.726 - 0.354 * fall(t), 0.465]), [0, d.yaw + spin, 0]);
        },
        tool,
        [1.102, 1.232, 1.299, 1.841, 1.892],
      ),
    );
    parts.push(
      body(
        'cup',
        'cup',
        (t) => carry(top(t), t),
        serving([
          [0.888, 0],
          [1.039, 1.051],
          [1.102, 1],
        ]),
        [1.816, 2.128],
      ),
    );
    parts.push(
      body(
        'scoop',
        'scoop',
        (t) => carry(add(top(t), [0, 0.359, 0]), t),
        serving([
          [1.263, 0],
          [1.512, 0.366],
          [1.704, 0.778],
          [1.871, 1],
        ]),
        [1.816, 2.128],
      ),
    );
    parts.push(
      body(
        'cherry',
        'cherry',
        (t) => {
          const fall = ease(t, 1.779, 2.081) * (1 - ease(t, 2.081, 2.243));
          const bounce = 0.084 * hop(t, 2.243, 2.408);
          const p = carry(add(top(t), [0.402 * fall, 0.708 + 0.317 * fall + bounce, 0.041]), t);
          p.rot[2] = 82 * fall - 60 * bounce;
          return p;
        },
        serving([
          [2.017, 0],
          [2.128, 0.983],
          [2.243, 1],
          [2.408, 1],
        ]),
        [2.081, 1.816],
      ),
    );
    extras.push(
      part({
        ...settingsForPart,
        id: 'shavings',
        time: 1.215,
        lifetime: [0.184, 0.336],
        bursts: [
          { time: 1.204, count: 7 },
          { time: 1.369, count: 7 },
          { time: 1.481, count: 6 },
          { time: 1.615, count: 6 },
        ],
        offsetOverPhase: constant(local([0, 1.461, 0.579])),
        shape: sphere(0.106),
        speed: [0.477, 1.194],
        velocity: local([0, -0.083, 0.364]),
        gravity: 3.172,
        rotation: [-117, 139],
        size: [0.038, 0.113],
        sizeOverLifetime: [
          [0, 0.5],
          [0.31, 1],
          [1, 0.071],
        ],
        color: fade('#ffffff', '#94d8ff', 0.978),
        render: paint(sprite('festival_crumb'), 2, 1.147),
      }),
    );
  } else if (kind === 'bao') {
    plate = [0, 1.148, 0.677];
    parts.push(
      body(
        'tray',
        'tray',
        (t) => carry(plate, t),
        serving([
          [1.092, 0],
          [1.208, 0.713],
          [1.373, 1.021],
          [1.455, 1],
        ]),
      ),
    );
    source = [0, 1.226, 1.003];
    const open = (t: number) => ease(t, 1.127, 1.679) * (1 - ease(t, 3.053, 3.386));
    parts.push(
      body(
        'lid',
        'lid',
        (t) => {
          const u = open(t);
          const shake = 0.023 * damp(t, 0.929, 0.289, 18) + 0.019 * hop(t, 3.386, reset);
          const a = -47 * u - 4 * damp(t, 1.679, 0.513, 12.417);
          return pose(local([0, 1.159 + 0.177 * u + shake, 0.09 + 0.031 * u]), pitch(d.yaw, a));
        },
        tool,
        [0.929, 1.127, 1.679, 3.053, 3.386],
      ),
    );
    for (const [i, p] of (
      [
        [0.214, 0.0, -0.13],
        [-0.214, 0, -0.13],
        [0, 0, 0.226],
      ] as Vec3[]
    ).entries()) {
      const at = add(plate, p),
        a = 1.39 + 0.165 * i;
      parts.push(
        body(
          'bun_' + i,
          'bun',
          (t) => {
            const bob = 0.092 * hop(t, a + 0.171, a + 0.482);
            const base = carry(add(at, [0, bob, 0]), t);
            base.rot[2] = (i === 0 ? -1 : 1) * 129 * bob;
            return base;
          },
          serving([
            [a, 0],
            [a + 0.171, 1],
            [a + 0.287, 1.047],
            [a + 0.442, 1],
          ]),
          [a + 0.482],
        ),
      );
    }
    for (const side of [-1, 1]) {
      steam(side < 0 ? 'vent_l' : 'vent_r', [0.381 * side, 1.221, 0.891], 1.225, '#c4f6bb', 13, side, 1.283);
      steam(side < 0 ? 'curl_l' : 'curl_r', [0.174 * side, 1.303, 0.894], 1.796, '#ffefaf', 6, side);
    }
  } else {
    const tilt = (t: number) =>
      -68 * ease(t, 1.066, 1.409) * (1 - ease(t, 1.953, 2.285)) - 3.2 * damp(t, 2.285, ready - 2.285, 10.61);
    const axle: Vec3 = [-0.446, 1.637, 0.651];
    const lip = add(axle, roll([0.236, 0.249, 0], -68));
    source = lip;
    plate = [0.403, 0.956, 0.698];
    parts.push(
      body(
        'star',
        'star',
        (t) => {
          const theta = 360 * ease(t, 1.061, 2.214);
          return pose(add(frame(t).at, local([0, 0.567, 0.631])), [0, d.yaw, theta]);
        },
        roof,
        [1.061, 2.214],
      ),
    );
    parts.push(body('kettle', 'kettle', (t) => held(axle, tilt(t)), tool, [1.066, 1.409, 1.953, 2.285]));
    parts.push(
      body(
        'box',
        'box',
        (t) => carry(plate, t),
        serving([
          [0.932, 0],
          [1.089, 1.086],
          [1.199, 1],
        ]),
      ),
    );
    parts.push(
      body(
        'pile',
        'pile',
        (t) => carry(add(plate, [0, 0.348, 0]), t),
        serving([
          [1.677, 0],
          [1.762, 0.394],
          [1.911, 0.711],
          [2.171, 1.013],
          [2.209, 1],
        ]),
      ),
    );
    for (let i = 0; i < 7; i++) {
      // A ballistic hop from the tipped lip to the moving pile. Hide
      // each kernel inside the box before returning it to the pot.
      const start = stable(d.action + i * 0.068),
        dt = 0.287 + 0.016 * (i % 3),
        end = stable(start + dt);
      const from = add(lip, [0, 0, 0.099 * Math.sin(i * 6.64)]);
      const goal = add(plate, [0.149 * Math.sin(i * 2.16), 0.245 + i * 0.027, 0.124 * Math.cos(i * 1.69)]);
      // The rim and landing point have different heights. Retain the
      // true peak as a knot even when it falls between 60 Hz samples.
      const gravity = 14.5;
      const peak = start + dt * 0.5 + (goal[1] - from[1]) / (gravity * dt);
      parts.push(
        body(
          'kernel_' + i,
          'kernel',
          (t) => {
            const u = clamp((t - start) / dt) * (1 - ease(t, end + 0.071, ready));
            const p = add(mul(from, 1 - u), mul(goal, u));
            p[1] += gravity * 0.5 * dt * dt * u * (1 - u);
            return held(p, (-1) ** i * u * 214);
          },
          [
            [0, 0],
            [start - 0.013, 0],
            [start + 0.026, 1],
            [end, 1],
            [end + 0.06, 0],
          ],
          [start, peak, end + 0.071],
        ),
      );
    }
    steam('toast', lip, 1.339, '#ffe771', 9, -1, 0.634);
  }

  const pickup = local(add(plate, lift(collect)));
  const out = (id: string, time: number, point: Vec3, size: number, duration: number) =>
    part({
      ...settingsForPart,
      id,
      time,
      lifetime: duration,
      size,
      maxParticles: 1,
      offsetOverPhase: constant(point),
      sizeOverLifetime: [
        [0, 0.086],
        [0.281, 1],
        [1, 0.037],
      ],
      color: swell(d.hot, d.edge, 0.914),
      render: glow(1.194, 3, sprite('festival_star')),
    });
  extras.push(
    part({
      ...settingsForPart,
      id: 'shadow',
      maxParticles: 1,
      lifetime,
      size: 4.082,
      offsetOverPhase: constant([0, 0.005, 0]),
      sizeOverLifetime: [
        [0, 0.033],
        [0.119, 1],
        [1, 1],
      ],
      color: solid('#1a1228', 0.86),
      render: flat(sprite('festival_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'trim',
      maxParticles: 1,
      lifetime: 0.748,
      size: 3.831,
      offsetOverPhase: constant([0, 0.028, 0]),
      sizeOverLifetime: [
        [0, 0.057],
        [0.632, 0.811],
        [1, 1.166],
      ],
      color: swell(d.hot, d.edge, 0.771),
      render: { ...flat(sprite('festival_band'), -2), blend: 'additive' },
    }),
    out('built', built, local([-0.793, d.roof, 0.314]), 0.66, 0.397),
    out('cook', d.action, local(source), 0.583, 0.298),
    out('ready', ready, local(add(plate, [0.288, 0.375, 0.235])), 0.484, 0.463),
    out('collect', collect, pickup, 0.728, 0.433),
    out('reset', reset, local([0.897, 1.576, 0.083]), 0.344, 0.186),
    part({
      ...settingsForPart,
      id: 'award',
      time: collect,
      lifetime: [0.312, 0.614],
      count: 16,
      shape: sphere(0.119),
      speed: [0.574, 1.623],
      gravity: 2.618,
      offsetOverPhase: constant(pickup),
      velocity: local([0, 1.476, 0.361]),
      size: [0.076, 0.208],
      rotation: [-35, 35],
      sizeOverLifetime: [
        [0, 0.23],
        [0.246, 1],
        [1, 0.063],
      ],
      color: fade(d.hot, d.edge, 0.94),
      render: glow(1.232, 3, sprite('festival_star')),
    }),
  );
  return defineEffect({
    id: 'spawn/' + d.id,
    style: 'toon',
    duration,
    seed: d.seed,
    rigView: 'elevated',
    taxonomy: {
      role: 'spawn',
      attach: ['point', 'unit'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'pc',
    },
    phases: phases(['impact', span], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [...parts, ...extras].map(inMetres),
  });
}
