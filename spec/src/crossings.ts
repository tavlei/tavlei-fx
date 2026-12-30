// Crossings use seconds in a local +Z-facing frame. Keep each
// moving assembly rigid. All paths compile to regular FXIR channels.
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

type Kind = 'maple' | 'sun' | 'pine' | 'mine';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
type Key = [number, number];
const settings = {
  maple: {
    id: 'maple_drawbridge',
    element: 'fire',
    yaw: -22,
    seed: 13901,
    hot: '#fff59d',
    edge: '#ff773c',
    unit: 0.754,
  },
  sun: {
    id: 'sun_turntable',
    element: 'holy',
    yaw: 21,
    seed: 13902,
    hot: '#fffcb2',
    edge: '#ffad4a',
    unit: 0.887,
  },
  pine: {
    id: 'pine_tram',
    element: 'wind',
    yaw: -12,
    seed: 13903,
    hot: '#dffffa',
    edge: '#5aeaff',
    unit: 0.728,
  },
  mine: {
    id: 'quarry_lift',
    element: 'earth',
    yaw: 19,
    seed: 13904,
    hot: '#f5ffaf',
    edge: '#75ffd1',
    unit: 0.811,
  },
};
const signal = 0.179,
  depart = 0.437,
  arrive = 2.734,
  ready = 3.221;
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

function pace(u: number) {
  return u * u * u * (10 + u * (-15 + 6 * u));
}
const progress = (time: number, end = arrive) => pace(clamp((time - depart) / (end - depart)));
const swing = (p: Vec3, degrees: number): Vec3 => {
  const a = degrees * rad;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
};
// Apply one uniform scale to the mechanism, particles and gravity.
function inMetres(e: Emitter, k: number): Emitter {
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

export function crossings(kind: Kind) {
  const d = settings[kind],
    local = (p: Vec3) => turn(p, d.yaw);
  const held = (p: Vec3, roll = 0) => pose(local(p), [0, d.yaw, roll]);
  const knots = [signal, depart, arrive, ready, 2.341, 3.052];
  const parts: Emitter[] = [],
    extras: Emitter[] = [];
  function body(id: string, mesh: string, track: Track) {
    parts.push(
      part({
        ...settingsForPart,
        id: 'part_' + id,
        lifetime,
        size: 1,
        maxParticles: 1,
        ...animate(track, knots),
        sizeOverLifetime: [
          [0, 1],
          [1, 1],
        ],
        color: solid('#ffffff'),
        render: {
          mode: 'mesh',
          mesh: { file: 'meshes/crossing_' + kind + '_' + mesh + '.mesh.json' },
          texture: sprite('crossing_' + kind),
          blend: 'opaque',
          cull: 'back',
          intensity: 1,
        },
      }),
    );
  }
  const glint = glow(1.216, 3, sprite('crossing_star'));
  function gleam(id: string, track: (t: number) => Vec3, size: number) {
    extras.push(
      part({
        ...settingsForPart,
        id,
        time: depart,
        lifetime: arrive - depart + 0.273,
        offsetOverPhase: animate((t) => pose(local(track(t))), knots).offsetOverPhase,
        color: swell(d.hot, d.hot, 0.736),
        size,
        render: glint,
      }),
    );
  }
  let landing: Track;
  if (kind === 'maple') {
    body('base', 'banks', () => held(zero));
    const angle = (t: number) => 67 * (1 - progress(t));
    for (const side of [-1, 1]) {
      const id = side < 0 ? 'west' : 'east';
      body(id, 'span', (t) =>
        pose(local([side * 1.356, 0.765, 0]), [0, d.yaw + (side > 0 ? 180 : 0), angle(t)]),
      );
      body(id + '_drum', 'drum', (t) => held([side * 1.356, 0.765, 0.825], -side * angle(t)));
      gleam(
        'lamp_' + id,
        (t) => {
          const [x, y] = swing([1.291, 0.438, 0], angle(t));
          return [side * (1.356 - x), 0.765 + y, 0.515];
        },
        0.465,
      );
    }
    landing = (t) => held(add([-1.356, 0.765, 0], swing([1.356, 0.074, 0], angle(t))));
  } else if (kind === 'sun') {
    body('base', 'foundation', () => held(zero));
    const yaw = (t: number) => -90 * (1 - progress(t));
    body('bearing', 'gear', (t) => pose(local([0, 0.583, 0]), [0, d.yaw - 2 * yaw(t), 0]));
    body('track', 'deck', (t) => pose(local([0, 0.704, 0]), [0, d.yaw + yaw(t), 0]));
    for (const s of [-1, 1]) {
      const id = s < 0 ? 'west' : 'east';
      body(id + '_signal', 'arm', (t) =>
        pose(local([s * 1.972, 1.59, s * 0.829]), [0, d.yaw + (s > 0 ? 180 : 0), 74 * ease(t, 3.052, ready)]),
      );
      body(id + '_lock', 'link', (t) => held([1.505 * s, 0.344 + 0.36 * ease(t, arrive, 3.052), 0]));
      gleam('sight_' + id, (t) => add([0, 0.871, 0], turn([s * 1.349, 0, 0.525], yaw(t))), 0.417);
    }
    landing = () => held([0, 0.855, 0]);
  } else if (kind === 'pine') {
    body('base', 'banks', () => held(zero));
    const move = (t: number) => progress(t, 2.341);
    // Approximate a loaded overhead rope as the same shallow parabola
    // used by the track mesh. A single pulley shares its centreline.
    const rope = (t: number): Vec3 => {
      const x = 2.83 * move(t) - 1.415;
      return [x, 2.34 + 0.193 * x - 0.275 * (1 - (x / 2.005) ** 2) + 0.115, 0];
    };
    const pivot = (t: number) => add(rope(t), [0, -0.247, 0]);
    // The cable slopes, so count actual travel along it for wheel spin.
    const length = (x: number) => {
      const k = 0.55 / 2.005 ** 2,
        u = 0.193 + k * x;
      return (u * Math.sqrt(1 + u * u) + Math.asinh(u)) / (2 * k);
    };
    const roll = (t: number) => {
      const u = clamp((t - depart) / (2.341 - depart));
      const v = clamp((t - 2.341) / (arrive - 2.341));
      // Tilt in the direction opposite the support acceleration.
      // The guide rails damp the pendulum until both lower corners
      // have cleared the platform, including the small return swing.
      const free = -156 * u * (1 - u) * (1 - 2 * u) - 2.81 * Math.sin(2 * Math.PI * v) * (1 - v) ** 2;
      const clearance = 1.43 - Math.abs(rope(t)[0]);
      const limit = Math.atan(clearance / 1.41) / rad;
      return limit * Math.tanh(free / limit);
    };
    body('yoke', 'yoke', (t) => held(rope(t)));
    body('wheel', 'roller', (t) => held(rope(t), -(length(rope(t)[0]) - length(-1.415)) / (0.088 * rad)));
    body('cabin', 'cabin', (t) => held(pivot(t), roll(t)));
    landing = (t) => held(add(pivot(t), swing([0, -1.123, 0], roll(t))));
    gleam('snow_light', (t) => add(rope(t), [0, 0.006, 0.191]), 0.396);
  } else {
    body('base', 'frame', () => held(zero));
    const rise = (t: number) => 1.34 * progress(t);
    landing = (t) => held([0, 0.471 + rise(t), 0]);
    body('car', 'car', landing);
    // Ten teeth, one pitch radius. A full turn advances 2πr metres.
    body('wheel', 'gear', (t) => held([-0.524, 0.471 + rise(t), 0.687], rise(t) / (0.176 * rad)));
    body('weight', 'weight', (t) => held([0.841, 1.811 - rise(t), 0.687]));
    gleam('tooth', (t) => [-0.715, 0.471 + rise(t), 0.742], 0.441);
  }
  const start = landing(depart).at,
    stop = landing(arrive).at;
  const floorRing = flat(sprite('crossing_ring'), 1, 1.219);
  const band = (id: string, time: number, at: Vec3, size: number) =>
    part({
      ...settingsForPart,
      id,
      time,
      lifetime: 0.531,
      offsetOverPhase: constant(add(at, [0, 0.031, 0])),
      size,
      sizeOverLifetime: [
        [0, 0.398],
        [0.483, 1.028],
        [1, 1.073],
      ],
      color: swell(d.hot, d.edge, 0.873),
      render: floorRing,
    });
  extras.push(
    ...[-1, 1].map((side) =>
      part({
        ...settingsForPart,
        id: side < 0 ? 'west_shade' : 'east_shade',
        lifetime,
        offsetOverPhase: constant(local([side * (kind === 'mine' ? 0.881 : 1.862), 0.018, 0])),
        size: kind === 'pine' ? 2.704 : 3.221,
        sizeOverLifetime: [
          [0, 1],
          [1, 1],
        ],
        color: solid('#08132a', 0.94),
        render: flat(sprite('crossing_haze'), -2, 0.849),
      }),
    ),
    part({
      ...settingsForPart,
      id: 'signal',
      time: signal,
      lifetime: 0.527,
      offsetOverPhase: constant(start),
      size: 1.136,
      rotation: 11,
      sizeOverLifetime: [
        [0, 0.082],
        [0.283, 1],
        [1, 0.05],
      ],
      color: fade('#fffdeb', d.hot, 0.914),
      render: glint,
    }),
    band('depart', depart, start, 1.177),
    part({
      ...settingsForPart,
      id: 'arrive',
      time: arrive,
      lifetime: 0.577,
      offsetOverPhase: constant(stop),
      size: 1.336,
      rotation: -13,
      sizeOverLifetime: [
        [0, 0.095],
        [0.21, 1],
        [1, 0.14],
      ],
      color: swell('#ffffff', d.hot, 0.944),
      render: glint,
    }),
    band('ready', ready, stop, 1.761),
    part({
      ...settingsForPart,
      id: 'pins',
      time: arrive + 0.069,
      lifetime: [0.387, 0.846],
      count: 23,
      offsetOverPhase: constant(stop),
      shape: sphere(0.253),
      velocity: [0, 1.051, 0],
      gravity: 2.461,
      speed: [0.619, 1.228],
      size: [0.083, 0.231],
      rotation: [-44, 52],
      color: fade(d.hot, d.edge, 0.923),
      render: glint,
    }),
  );
  if (kind === 'pine') {
    for (let i = 0; i < 4; i++) {
      const place = local([-0.929 + 0.594 * i, 2.54 - (i % 2) * 0.217, -0.287]);
      extras.push(
        part({
          ...settingsForPart,
          id: 'snow_' + i,
          time: depart + 0.381 * i,
          count: 5,
          lifetime: [0.417, 1.123],
          offsetOverPhase: constant(place),
          shape: sphere(0.19),
          size: [0.052, 0.1],
          gravity: 0.821,
          velocity: [0.281, -0.406, 0.235],
          speed: [0.083, 0.163],
          color: swell('#ffffff', '#9cefff', 0.877),
          render: paint(sprite('crossing_star'), 2, 1.184),
        }),
      );
    }
  } else
    for (const s of [-1, 1]) {
      const at = local(
        kind === 'maple'
          ? [s * 1.356, 0.798, 0.646]
          : kind === 'sun'
            ? [s * 1.522, 0.831, 0]
            : [s * 0.818, 0.391, 0.511],
      );
      extras.push(
        part({
          ...settingsForPart,
          id: s < 0 ? 'port_steam' : 'starboard_steam',
          time: kind === 'mine' ? depart + 0.072 : arrive + 0.03,
          lifetime: [0.385, 0.792],
          count: 6,
          offsetOverPhase: constant(at),
          shape: sphere(0.069),
          velocity: local([s * 0.54, 0.481, 0.127]),
          speed: [0.263, 0.612],
          size: [0.18, 0.391],
          rotation: [-62, 73],
          sizeOverLifetime: [
            [0, 0.189],
            [0.521, 1],
            [1, 1.641],
          ],
          color: swell('#fff7dd', d.edge, 0.551),
          render: paint(sprite('crossing_puff'), 1, 1.123),
        }),
      );
    }
  return defineEffect({
    id: 'spawn/' + d.id,
    style: 'toon',
    duration,
    seed: d.seed,
    rigView: 'elevated',
    taxonomy: { role: 'spawn', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
    phases: phases(['impact', span], ['linger', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [...parts, ...extras].map((e) => inMetres(e, d.unit)),
  });
}
