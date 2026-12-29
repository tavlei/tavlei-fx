// Each tower grows, rests, fires, then returns to the same armed pose.
// Track positions are metres. Pitch, yaw and roll are degrees.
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

type Kind = 'koi' | 'oak' | 'prism' | 'bell';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;

const settings = {
  koi: {
    id: 'koi_spout',
    seed: 13501,
    element: 'water',
    yaw: -26,
    fire: 1.451,
    hot: '#f4ffff',
    edge: '#38e6fa',
    base: 'court',
  },
  oak: {
    id: 'acorn_sling',
    seed: 13502,
    element: 'nature',
    yaw: 32,
    fire: 1.533,
    hot: '#ffffbc',
    edge: '#b1f04b',
    base: 'keep',
  },
  prism: {
    id: 'prism_spire',
    seed: 13503,
    element: 'ice',
    yaw: -14,
    fire: 1.724,
    hot: '#dfffff',
    edge: '#85acff',
    base: 'spire',
  },
  bell: {
    id: 'storm_belfry',
    seed: 13504,
    element: 'lightning',
    yaw: 21,
    fire: 1.646,
    hot: '#fffecf',
    edge: '#79f7ff',
    base: 'belfry',
  },
};
const armed = 0.81,
  reset = 2.78;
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
// Flipped fins use an extra half-turn, leaving the attachment in place.
function facing(yaw: number, tilt = 0, roll = 0, flip = false): Vec3 {
  const a = yaw * rad,
    b = tilt * rad;
  const x = Math.atan2(Math.sin(b), Math.cos(a) * Math.cos(b));
  const y = Math.asin(Math.sin(a) * Math.cos(b));
  const z = Math.atan2(-Math.sin(a) * Math.sin(b), Math.cos(a));
  return [x / rad, y / rad + (flip ? 180 : 0), (flip ? -z : z) / rad + roll];
}
function bounce(t: number, from: number, frequency: number, damping: number) {
  const u = Math.max(0, t - from);
  return Math.sin(frequency * u) * Math.exp(-damping * u) * (1 - ease(t, 2.43, reset));
}
const footprint = [
  [0, 0],
  [0.135, 0.48],
  [0.296, 1.042],
  [0.383, 0.99],
  [0.461, 1],
];
const crown = [
  [0, 0],
  [0.184, 0],
  [0.356, 0.34],
  [0.55, 1.046],
  [0.679, 0.977],
  [armed, 1],
];
function growth(keys: number[][], t: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (t <= b[0]!) return a[1]! + (b[1]! - a[1]!) * clamp((t - a[0]!) / (b[0]! - a[0]!));
    a = b;
  }
  return a[1]!;
}
function body(
  kind: Kind,
  id: string,
  mesh: string,
  read: Track,
  knots: number[] = [],
  keys = crown,
): Emitter {
  const d = settings[kind];
  const base = id === 'base';
  const track = (t: number) => {
    const p = read(t);
    if (base || t >= armed) return p;
    const g = growth(crown, t);
    const ledge = { koi: 1.268, oak: 1.214, prism: 1.524, bell: 2.226 }[kind];
    const at = scale(p.at, g);
    at[1] += (1 - g) * ledge;
    return pose(at, p.rot);
  };
  return part({
    ...settingsForPart,
    id: 'part_' + id,
    lifetime,
    size: 1,
    maxParticles: 1,
    sizeOverLifetime: keys
      .map(([s, k]) => [stable(s! / lifetime), k!] as [number, number])
      .concat([[1, keys.at(-1)![1]!]]),
    color: solid('#ffffff'),
    ...animate(track, [armed, d.fire, reset, ...keys.map((a) => a[0]!), ...knots]),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/sentries_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('sentries_' + kind),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}
type Mechanism = { parts: Emitter[]; muzzle: Vec3; extras: Emitter[] };

// The fan-shaped spray follows the forward axis of the mouth.
function spout(): Mechanism {
  const { yaw, fire, hot, edge } = settings.koi;
  const state = (t: number) => {
    const breath = ease(t, 0.946, fire) * (1 - ease(t, fire, fire + 0.263));
    const kick = bounce(t, fire, 16.74, 6.45);
    const a = -4 - 8.5 * breath - 6 * kick;
    const pivot: Vec3 = [0, 1.817 + 0.061 * breath, -0.022 + 0.088 * breath - 0.31 * kick];
    const onFish = (p: Vec3) => turn(add(pivot, pitch(p, a)), yaw);
    return { a, onFish, kick, breath };
  };
  const muzzle = state(fire).onFish([0, 0, 1.117]);
  const parts = [
    body('koi', 'head', 'head', (t) => {
      const { a, onFish } = state(t);
      return pose(onFish(zero), facing(yaw, a));
    }),
  ];
  const extras: Emitter[] = [];
  for (const [i, s] of sides.entries()) {
    parts.push(
      body('koi', 'fin_' + i, 'fin', (t) => {
        const { a, onFish, breath, kick } = state(t);
        const fold = 17 * (1 - ease(t, 0.18, armed)) + 36 * breath - 47 * kick;
        return pose(onFish([s * 0.542, -0.089, 0.16]), facing(yaw, a, fold - 18, s < 0));
      }),
    );
  }
  for (const [i, s] of [-1, -0.5, 0, 0.5, 1].entries()) {
    extras.push(
      part({
        ...settingsForPart,
        id: 'jet_' + i,
        time: stable(fire + 0.023 * Math.abs(s)),
        lifetime: [0.302, 0.486],
        offsetOverPhase: constant(muzzle),
        count: 7,
        speed: [0.261, 0.624],
        shape: sphere(0.062),
        velocity: turn([1.333 * s, 1.47 + 0.684 * Math.cos(s * 3), 2.804 - Math.abs(s) * 0.93], yaw),
        gravity: 7.104,
        size: [0.103, 0.298],
        sizeOverLifetime: [
          [0, 0.808],
          [0.157, 1],
          [0.67, 0.63],
          [1, 0.057],
        ],
        color: fade(hot, edge, 0.937),
        render: paint(sprite('sentries_foam'), 2, 1.124),
      }),
    );
  }
  return { parts, muzzle, extras };
}

// The seed inherits tangential velocity at release. It disappears downrange
// before a fresh round grows into the waiting cup.
function sling(): Mechanism {
  const { yaw, fire, hot, edge } = settings.oak;
  const pivot: Vec3 = [0, 1.542, 0];
  const strike = fire - 0.227,
    stop = fire + 0.246,
    knots = [strike, stop];
  const angle = (t: number) => {
    const drawn = ease(t, 0.96, strike);
    const u = clamp((t - strike) / (stop - strike));
    const launched = u * u * (3 - 2 * u);
    return (
      -27 - 42 * drawn + 99 * launched - 57 * ease(t, stop + 0.078, 2.42) - 27 * bounce(t, stop, 20.8, 7.03)
    );
  };
  const cup = (t: number) => turn(add(pivot, pitch([0, 1.167, 0], angle(t))), yaw);
  const muzzle = cup(fire);
  const a = angle(fire);
  const u0 = (fire - strike) / (stop - strike);
  const angularRate = (99 * rad * 6 * u0 * (1 - u0)) / (stop - strike);
  const v = turn(pitch([0, 0, 1.167 * angularRate], a), yaw);
  const end = fire + 0.421,
    reload = 2.29;
  const parts = [
    body('oak', 'arm', 'arm', (t) => pose(turn(pivot, yaw), facing(yaw, angle(t))), knots),
    body(
      'oak',
      'acorn',
      'acorn',
      (t) => {
        if (t <= fire || t >= reload) return pose(cup(t), facing(yaw, angle(t)));
        const u = Math.min(t, end) - fire;
        const p = add(add(muzzle, scale(v, u)), [0, -4.65 * u * u, 0]);
        // Move the hidden seed back into the cup without a discontinuity
        // in the transform curves exported to game animation tracks.
        const f = ease(t, end, reload);
        const at = add(scale(p, 1 - f), scale(cup(t), f));
        return pose(at, facing(yaw, (a + 139 * u) * (1 - f) + angle(t) * f, 803 * u * (1 - f)));
      },
      knots,
      [...crown, [fire + 0.233, 1], [end, 0], [reload, 0], [2.543, 1.083], [2.691, 1]],
    ),
  ];
  const extras: Emitter[] = [];
  for (const [i, s] of sides.entries()) {
    parts.push(
      body('oak', 'leaf_' + i, 'leaf', (t) => {
        const open =
          46 * ease(t, fire - 0.084, fire + 0.206) * (1 - ease(t, fire + 0.379, 2.581)) +
          21 * bounce(t, fire + 0.206, 16.628, 6.45);
        return pose(turn([s * 0.676, 1.359, 0.205], yaw), facing(yaw, 0, 18 + open, s < 0));
      }),
    );
    extras.push(
      part({
        ...settingsForPart,
        id: 'pollen_' + i,
        time: stable(fire + 0.119),
        lifetime: [0.375, 0.71],
        count: 13,
        shape: sphere(0.156),
        offsetOverPhase: constant(turn([s * 0.95, 1.516, 0.211], yaw)),
        velocity: turn([s * 0.711, 1.554, 0.527], yaw),
        gravity: 4.707,
        speed: [0.561, 1.193],
        size: [0.07, 0.164],
        color: fade(hot, edge),
        rotation: [-82, 86],
        render: glow(1.13, 3, sprite('sentries_glint')),
      }),
    );
  }
  return { parts, muzzle, extras };
}

function focus(): Mechanism {
  const { yaw, fire, hot, edge } = settings.prism;
  const charge = (t: number) => ease(t, 0.938, fire) * (1 - ease(t, fire + 0.062, 2.602));
  const kick = (t: number) => bounce(t, fire, 16.169, 6.019);
  const twist = (t: number) => ease(t, 0.891, 2.594);
  const height = (t: number) => 2.137 + 0.33 * charge(t) - 0.27 * kick(t);
  const muzzle: Vec3 = [0, height(fire) + 0.637, 0];
  const parts = [body('prism', 'gem', 'gem', (t) => pose([0, height(t), 0], [0, yaw + 360 * twist(t), 0]))];
  const extras: Emitter[] = [];
  for (let i = 0; i < 3; i++) {
    const phase = yaw + 120 * i + 6;
    const lens = (t: number) => {
      const a = phase - 360 * twist(t);
      const p = turn([0, 2.012 + 0.72 * charge(t), 0.945 - 0.381 * charge(t) + 0.167 * kick(t)], a);
      return pose(p, [0, a, 0]);
    };
    parts.push(body('prism', 'lens_' + i, 'lens', lens));
    for (let j = 0; j < 4; j++) {
      const t = stable(fire - 0.406 + 0.083 * j);
      const { at } = lens(t);
      extras.push(
        part({
          ...settingsForPart,
          id: 'focus_' + i + '_' + j,
          time: t,
          lifetime: stable(fire - t),
          maxParticles: 1,
          offsetOverPhase: constant(at),
          velocity: scale(add(muzzle, scale(at, -1)), 1 / (fire - t)),
          size: 0.382 - 0.034 * j,
          sizeOverLifetime: [
            [0, 0.169],
            [0.52, 1],
            [1, 0.069],
          ],
          color: swell(hot, edge),
          render: glow(1.281, 3, sprite('sentries_glint')),
        }),
      );
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    extras.push(
      part({
        ...settingsForPart,
        id: 'facet_' + i,
        time: fire,
        offsetOverPhase: constant(muzzle),
        lifetime: 0.547,
        count: 3,
        speed: [0.133, 0.551],
        shape: sphere(0.047),
        velocity: [2.219 * Math.sin(a), 0.232, 2.219 * Math.cos(a)],
        gravity: 4.141,
        size: [0.19, 0.296],
        rotation: [-37, 42],
        sizeOverLifetime: [
          [0, 0.17],
          [0.261, 1],
          [1, 0.04],
        ],
        color: fade(hot, edge),
        render: glow(1.156, 3, sprite('sentries_glint')),
      }),
    );
  }
  return { parts, muzzle, extras };
}

function ring(): Mechanism {
  const { yaw, fire } = settings.bell;
  const pivot: Vec3 = [0, 2.231, 0];
  // The centre of the striker is 1.018 m below its hinge. Solve for
  // tangency of the 14 cm hammer with the inside corner of the bell.
  const depth = 1.062 - 0.25,
    radius = 0.642,
    length = 1.018;
  const dist = Math.hypot(depth, radius);
  const contact =
    -(Math.atan2(radius, depth) - Math.acos((dist ** 2 + length ** 2 - 0.14 ** 2) / (2 * dist * length))) /
    rad;
  const back = 1.309;
  const angle = (t: number) =>
    24 * ease(t, 0.938, back) -
    46 * ease(t, back, fire) +
    22 * ease(t, fire, 2.103) +
    16 * bounce(t, fire, 10.94, 3.227);
  const relative = (t: number) =>
    18 * ease(t, 1.032, back) +
    (contact - 18) * ease(t, back + 0.081, fire) -
    contact * ease(t, fire, 1.859) +
    24 * bounce(t, fire, 14.4, 3.876);
  const lip = (t: number) => turn(add(pivot, pitch([0, -1.062, 0.642], angle(t))), yaw);
  const muzzle = lip(fire);
  const parts = [
    body('bell', 'chime', 'chime', (t) => pose(turn(pivot, yaw), facing(yaw, angle(t))), [back]),
    body(
      'bell',
      'striker',
      'striker',
      (t) => {
        const hinge = add(pivot, pitch([0, -0.25, 0], angle(t)));
        return pose(turn(hinge, yaw), facing(yaw, angle(t) + relative(t)));
      },
      [back, back + 0.081],
    ),
  ];
  for (const [i, s] of sides.entries()) {
    const start = fire + i * 0.027;
    const knots = [
      [0, 0],
      [start, 0],
      [start + 0.056, 1],
      [start + 0.098, 0.871],
      [start + 0.149, 1.085],
      [start + 0.221, 0],
    ];
    parts.push(
      body('bell', 'arc_' + i, 'arc', (t) => pose(lip(t), facing(yaw, 0, s > 0 ? -6 : 13, s < 0)), [], knots),
    );
  }
  return { parts, muzzle, extras: [] };
}

function signals(kind: Kind, muzzle: Vec3): Emitter[] {
  const { fire, hot, edge, yaw } = settings[kind];
  const light = constant(muzzle);
  const out: Emitter[] = [
    part({
      ...settingsForPart,
      id: 'shade',
      size: 4.418,
      maxParticles: 1,
      lifetime,
      sizeOverLifetime: [
        [0, 0.014],
        [0.133, 1],
        [1, 1],
      ],
      color: solid('#170e23', 0.882),
      offsetOverPhase: constant([0, 0.004, 0]),
      render: flat(sprite('sentries_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'assemble',
      time: 0.148,
      lifetime: 0.733,
      size: 3.398,
      maxParticles: 1,
      offsetOverPhase: constant([0, 0.014, 0]),
      sizeOverLifetime: [
        [0, 0.328],
        [0.61, 0.899],
        [1, 1.056],
      ],
      color: swell(hot, edge, 0.821),
      render: { ...flat(sprite('sentries_ripple'), -2), blend: 'additive' },
    }),
    part({
      ...settingsForPart,
      id: 'armed',
      time: armed,
      lifetime: 0.41,
      size: 0.531,
      maxParticles: 1,
      offsetOverPhase: constant(turn([0.205, kind === 'bell' ? 2.614 : 1.292, 0.913], yaw)),
      sizeOverLifetime: [
        [0, 0.125],
        [0.291, 1],
        [1, 0.113],
      ],
      color: swell(hot, edge, 0.893),
      render: glow(1.177, 3, sprite('sentries_glint')),
    }),
    part({
      ...settingsForPart,
      id: 'release',
      time: fire,
      lifetime: 0.466,
      size: 1.31,
      maxParticles: 1,
      offsetOverPhase: light,
      sizeOverLifetime: [
        [0, 0.318],
        [0.138, 1],
        [0.52, 0.553],
        [1, 0.019],
      ],
      color: fade(hot, edge, 0.978),
      render: glow(1.37, 3, sprite('sentries_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'flash',
      time: fire,
      lifetime: 0.283,
      size: 1.017,
      maxParticles: 1,
      offsetOverPhase: light,
      rotation: [-17, 17],
      sizeOverLifetime: [
        [0, 0.513],
        [0.27, 1],
        [1, 0.037],
      ],
      color: fade(hot, edge, 0.995),
      render: glow(1.33, 4, sprite('sentries_glint')),
    }),
    part({
      ...settingsForPart,
      id: 'ring',
      time: fire,
      lifetime: 0.561,
      size: kind === 'prism' ? 2.818 : kind === 'oak' ? 1.621 : 1.937,
      maxParticles: 1,
      offsetOverPhase: light,
      sizeOverLifetime: [
        [0, 0.081],
        [0.45, 0.793],
        [1, 1.161],
      ],
      color: fade(hot, edge, 0.861),
      render:
        kind === 'prism'
          ? { ...flat(sprite('sentries_ripple'), 2), blend: 'additive' }
          : glow(1.193, 3, sprite('sentries_ripple')),
    }),
  ];
  for (const [i, s] of sides.entries()) {
    out.push(
      part({
        ...settingsForPart,
        id: 'chips_' + i,
        time: fire,
        lifetime: [0.236, 0.666],
        count: 11,
        offsetOverPhase: light,
        shape: sphere(0.104),
        speed: [0.268, kind === 'prism' || kind === 'oak' ? 0.979 : kind === 'koi' ? 1.38 : 1.653],
        gravity: kind === 'bell' ? 3.601 : 4.876,
        velocity: turn([s * 1.176, kind === 'bell' ? 1.741 : 0.831, 0.667], yaw),
        size: [0.054, 0.142],
        rotation: [-163, 162],
        sizeOverLifetime: [
          [0, 0.526],
          [0.293, 1],
          [0.731, 0.64],
          [1, 0.075],
        ],
        color: fade(hot, edge, 0.953),
        render: glow(1.165, 3, sprite('sentries_spark')),
      }),
    );
  }
  return out;
}

// Scale distances, speeds and accelerations together. A shorter tower keeps
// its exact release time and its socket stays attached to the moving part.
const unit = { koi: 0.944, oak: 0.829, prism: 0.79, bell: 0.879 };
function inMetres(kind: Kind, e: Emitter): Emitter {
  const k = unit[kind];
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
export function sentry(kind: Kind) {
  const d = settings[kind];
  const { parts, muzzle, extras } = { koi: spout, oak: sling, prism: focus, bell: ring }[kind]();
  return defineEffect({
    id: 'summon/' + d.id,
    style: 'toon',
    seed: d.seed,
    duration,
    rigView: 'elevated',
    taxonomy: {
      role: 'summon',
      attach: ['point', 'area'],
      lifecycle: 'one_shot',
      intensity: 'damage',
      perf: 'pc',
    },
    phases: phases(['impact', span], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [
      body(kind, 'base', d.base, () => pose(zero, [0, d.yaw, 0]), [], footprint),
      ...parts,
      ...extras,
      ...signals(kind, muzzle),
    ].map((e) => inMetres(kind, e)),
  });
}
