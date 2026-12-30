// Building upgrades use seconds in a local +Z-facing frame. Keep each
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

type Kind = 'beacon' | 'lily' | 'clock' | 'kite';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
type Key = [number, number];

const settings = {
  beacon: {
    id: 'harbor_beacon',
    element: 'fire',
    seed: 13801,
    yaw: -18,
    hot: '#fff6a4',
    edge: '#ff793e',
    device: 'lens',
    unit: 0.839,
  },
  lily: {
    id: 'lily_spring',
    element: 'water',
    seed: 13802,
    yaw: 16,
    hot: '#d1ffff',
    edge: '#36caf6',
    device: 'pearl',
    unit: 0.927,
  },
  clock: {
    id: 'clock_hall',
    element: 'arcane',
    seed: 13803,
    yaw: 21,
    hot: '#ffe29b',
    edge: '#bc7bff',
    device: 'minute',
    unit: 0.881,
  },
  kite: {
    id: 'sky_harbor',
    element: 'wind',
    seed: 13804,
    yaw: -19,
    hot: '#fffbc8',
    edge: '#48efbb',
    device: 'rotor',
    unit: 0.783,
  },
};
const built = 0.473,
  unlock = 0.793,
  ready = 1.634,
  power = 1.906,
  settled = 3.562;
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
function sample(keys: Key[], t: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (t <= b[0]) return a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]));
    a = b;
  }
  return a[1];
}

const baseKeys: Key[] = [
  [0, 0],
  [0.069, 0.297],
  [0.233, 1.027],
  [0.318, 0.992],
  [built, 1],
];
const newKeys: Key[] = [
  [0, 0],
  [unlock, 0],
  [0.977, 0.248],
  [1.218, 0.799],
  [1.427, 1.036],
  [1.537, 0.993],
  [ready, 1],
];
function damp(t: number, from: number, duration: number, freq: number) {
  const k = clamp((t - from) / duration);
  return Math.sin(k * freq) * (1 - k) ** 2;
}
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

export function upgrades(kind: Kind) {
  const d = settings[kind],
    local = (p: Vec3) => turn(p, d.yaw);
  const held = (p: Vec3, roll = 0) => pose(local(p), [0, d.yaw, roll]);
  const grow = (t: number) => sample(baseKeys, t);
  const raise = (t: number) => sample(newKeys, t);
  const knots = [
    built,
    unlock,
    ready,
    power,
    settled,
    ...baseKeys.map((x) => x[0]),
    ...newKeys.map((x) => x[0]),
  ];
  function body(id: string, mesh: string, track: Track, keys: Key[] = baseKeys, stops: number[] = []) {
    const extra = [...knots, ...keys.map(([s]) => s), ...stops];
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
        mesh: { file: 'meshes/upgrade_' + kind + '_' + mesh + '.mesh.json' },
        texture: sprite('upgrade_' + kind),
        blend: 'opaque',
        cull: 'back',
        intensity: 1,
      },
    });
  }

  const parts: Emitter[] = [],
    extras: Emitter[] = [];
  const foundation = body(
    'foundation',
    kind === 'beacon' ? 'pier' : kind === 'lily' ? 'pool' : kind === 'kite' ? 'pad' : 'market',
    () => held(zero),
  );
  parts.push(foundation);
  if (kind === 'beacon') {
    // Hide the collapsed column behind the collar. The light rotates
    // independently of the balcony. An opposing pair of glints traces it.
    const tier = (t: number) => 1.093 * grow(t) + 1.074 * raise(t);
    const spin = (t: number) => -28 + 404 * ease(t, 1.183, settled);
    const hub = (t: number): Vec3 => [0, tier(t) + 0.394 * grow(t), 0];
    parts.push(
      body('shaft', 'shaft', () => held([0, 1.093, 0]), newKeys),
      body('gallery', 'gallery', (t) => held([0, tier(t), 0])),
      body('lens', 'light', (t) => pose(local(hub(t)), [0, d.yaw + spin(t), 0])),
    );
    for (const i of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const radius = i * (0.352 + 0.28 * j);
        const point = (t: number) => pose(local(add(hub(t), turn([0, 0, radius], spin(t)))));
        extras.push(
          part({
            ...settingsForPart,
            id: 'sweep_' + (i < 0 ? 'port' : 'starboard') + '_' + j,
            time: ready + 0.041 * j,
            lifetime: 1.902 - j * 0.056,
            size: 0.588 + j * 0.283,
            offsetOverPhase: animate(point, knots).offsetOverPhase,
            color: swell(d.hot, d.hot, 0.83 - 0.206 * j),
            render: glow(1.231, 2, sprite('upgrade_haze')),
          }),
        );
      }
  }
  if (kind === 'lily') {
    const hub = (t: number) => 0.792 * grow(t) + 0.873 * raise(t);
    parts.push(body('column', 'column', () => held([0, 0.792, 0]), newKeys));
    for (let j = 0; j < 6; j++) {
      const angle = 60 * j + 16;
      const folded = (t: number) =>
        73 - 64 * ease(t, 0.721 + 0.049 * j, 1.339 + 0.05 * j) - 9 * damp(t, 1.339 + 0.05 * j, 0.42, 10.4);
      parts.push(
        body('petal_' + j, 'petal', (t) => {
          const pivot = turn([0.162 * grow(t), hub(t), 0], angle);
          return pose(local(pivot), [0, d.yaw + angle, folded(t)]);
        }),
      );
    }
    const stem = (t: number) => 0.737 + 0.133 * Math.sin(2 * Math.PI * ease(t, ready, settled));
    parts.push(
      body(
        'pearl',
        'orb',
        (t) => pose(local([0, hub(t) + stem(t) * raise(t), 0]), [0, d.yaw + 151 * ease(t, 0.95, settled), 0]),
        newKeys,
      ),
    );
    const streams: Key[] = [
      [0, 0],
      [1.499, 0],
      [1.551, 0.247],
      [ready, 0.881],
      [1.709, 1],
    ];
    parts.push(body('streams', 'jets', () => held(zero), streams));
    for (let j = 0; j < 4; j++) {
      // Water beads move from rim to centre. Wrap the path only while
      // the geometry is invisible, retaining the true apex as a knot.
      const first = 1.724 + 0.073 * j,
        flight = 0.529,
        period = 0.744;
      const sizes: Key[] = [[0, 0]];
      const peak = flight * (0.5 + 0.443 / (2 * 2.212));
      const stops = [];
      for (let k = 0; k < 2; k++) {
        const start = stable(first + period * k);
        sizes.push([start, 0], [start + 0.042, 1], [start + flight - 0.051, 1], [start + flight, 0]);
        stops.push(start + peak);
      }
      parts.push(
        body(
          'drop_' + j,
          'drop',
          (t) => {
            const u = clamp((t - first - (t >= first + period - 0.083 ? period : 0)) / flight);
            return held(turn([0, 0.902 + 0.443 * u + 2.212 * u * (1 - u), 0.992 - 0.796 * u], 45 + j * 90));
          },
          sizes,
          stops,
        ),
      );
    }
  }

  if (kind === 'clock') {
    // At 11:43 the minute hand catches up in 17 minutes of dial time.
    // The escapement and hour hand share exactly one gear ratio.
    const spindle = (t: number, x: number, y: number, z: number): Vec3 =>
      add([0, 1.417, 0], mul([x, y, z], raise(t)));
    const advance = (t: number) =>
      102 * (1 - ease(t, 1.241, power)) - 4.16 * damp(t, power, 0.341, 8.01) - 42 * ease(t, 2.408, settled);
    parts.push(
      body('tower', 'tower', () => held([0, 1.417, 0]), newKeys),
      body('hour', 'hour', (t) => held(spindle(t, 0, 0.462, 0.603), advance(t) / 12), newKeys),
      body('minute', 'minute', (t) => held(spindle(t, 0, 0.462, 0.638), advance(t)), newKeys),
    );
    for (const s of [-1, 1])
      parts.push(
        body(
          s < 0 ? 'west' : 'east',
          'bell',
          (t) => {
            const swing = 48 * damp(t, power, settled - power, 22.4) * s;
            return held(spindle(t, s * 0.868, 0.615, 0), swing);
          },
          newKeys,
        ),
      );
  }
  if (kind === 'kite') {
    // The port rests on four feet. Lift first, then spread the wings.
    const high = (t: number) =>
      0.345 * grow(t) +
      1.068 * ease(t, 0.676, 1.426) +
      0.069 * damp(t, 1.426, 0.462, 7.83) +
      0.066 * Math.sin(2 * Math.PI * ease(t, 1.927, settled));
    const center = (t: number): Vec3 => [0, high(t), 0];
    const onDeck = (t: number, x: number, y: number, z: number) => add(center(t), mul([x, y, z], grow(t)));
    const spin = (t: number) => 12 - 1052 * ease(t, 0.578, settled);
    parts.push(
      body('station', 'port', (t) => held(center(t))),
      body('rotor', 'prop', (t) => held(onDeck(t, 0, 1.206, 0.745), spin(t))),
    );
    for (const s of [-1, 1]) {
      const name = s < 0 ? 'left' : 'right';
      parts.push(
        body(name, name, (t) => {
          const folded = 84 - 78 * ease(t, 1.069, ready) - 9 * damp(t, ready, 0.448, 12.6);
          return held(onDeck(t, s * 0.714, 1.062, 0), s * folded);
        }),
      );
    }
    extras.push(
      part({
        ...settingsForPart,
        id: 'lift',
        time: 0.64,
        lifetime: 0.934,
        count: 24,
        offsetOverPhase: constant([0, 0.471, 0]),
        shape: sphere(0.194),
        velocity: [0, 0.342, 0],
        speed: [0.887, 1.227],
        gravity: 1.582,
        size: [0.302, 0.463],
        sizeOverLifetime: [
          [0, 0.11],
          [0.21, 0.99],
          [1, 1.62],
        ],
        color: swell('#fff8d5', d.edge, 0.647),
        render: paint(sprite('upgrade_haze'), 1, 0.87),
      }),
    );
  }
  const device = parts.find((e) => e.id === 'part_' + d.device)!.offsetOverPhase!;
  // Read the socket from the authored paths so the effect and the
  // downloadable model share the same point, even between frames.
  const position = (t: number) => device.map((axis) => sample(axis, t / span)) as Vec3;
  const focal = position(power);
  if (kind === 'kite') {
    // Short, offset pulses under the lifting terminal.
    for (let i = 0; i < 4; i++)
      extras.push(
        part({
          ...settingsForPart,
          id: 'wash_' + i,
          time: 1.223 + i * 0.471,
          lifetime: 0.688,
          size: 1.71,
          offsetOverPhase: constant([0, 1.351, 0]),
          velocity: [0, -1.186, 0],
          sizeOverLifetime: [
            [0, 0.419],
            [0.382, 0.672],
            [1, 1.218],
          ],
          color: swell(d.hot, d.edge, 0.706),
          render: flat(sprite('upgrade_band'), -1, 1.14),
        }),
      );
  }
  const star = sprite('upgrade_star'),
    band = sprite('upgrade_band');
  const gleam = glow(1.291, 3, star);
  const disc = flat(band, -1, 1.14);
  extras.push(
    part({
      ...settingsForPart,
      id: 'shade',
      lifetime,
      offsetOverPhase: constant([0, 0.025, 0]),
      size: 4.263,
      sizeOverLifetime: [
        [0, 0.021],
        [0.087, 1],
        [1, 1],
      ],
      color: solid('#070e21', 0.874),
      render: flat(sprite('upgrade_haze'), -2, 0.856),
    }),
    part({
      ...settingsForPart,
      id: 'built',
      time: built,
      lifetime: 0.481,
      offsetOverPhase: constant([0, 0.058, 0]),
      size: 3.656,
      sizeOverLifetime: [
        [0, 1.24],
        [0.692, 1],
        [1, 0.633],
      ],
      color: swell(d.hot, d.edge, 0.897),
      render: disc,
    }),
    part({
      ...settingsForPart,
      id: 'unlock',
      time: unlock,
      lifetime: 0.687,
      count: 21,
      offsetOverPhase: constant([0, 0.48, 0]),
      shape: sphere(0.776),
      velocity: [0, 2.613, 0],
      speed: [0.574, 1.134],
      gravity: 1.149,
      rotation: [-55, 36],
      size: [0.069, 0.244],
      color: swell(d.hot, d.edge, 0.952),
      render: gleam,
    }),
    part({
      ...settingsForPart,
      id: 'ready',
      time: ready,
      lifetime: 0.743,
      offsetOverPhase: constant([0, 0.105, 0]),
      // Cap the outer wave in world space. Wider bases sit closer to
      // the bottom edge of the elevated reference camera.
      size: Math.min(4.86, 4.08 / d.unit),
      sizeOverLifetime: [
        [0, 0.269],
        [0.509, 0.913],
        [1, 1],
      ],
      color: fade(d.hot, d.edge, 0.969),
      render: disc,
    }),
    part({
      ...settingsForPart,
      id: 'power',
      time: power,
      lifetime: 0.343,
      offsetOverPhase: constant(focal),
      size: 1.385,
      rotation: 13,
      sizeOverLifetime: [
        [0, 0.087],
        [0.224, 1],
        [1, 0.057],
      ],
      color: fade('#ffffef', d.hot, 0.847),
      render: gleam,
    }),
    part({
      ...settingsForPart,
      id: 'crown',
      time: power + 0.062,
      count: 22,
      lifetime: [0.479, 1.141],
      offsetOverPhase: constant(focal),
      shape: sphere(0.231),
      velocity: [0, 0.704, 0],
      speed: [0.89, 1.581],
      gravity: 2.48,
      size: [0.053, 0.183],
      rotation: [-71, 83],
      color: fade(d.hot, d.edge, 1),
      render: gleam,
    }),
    part({
      ...settingsForPart,
      id: 'settled',
      time: settled,
      lifetime: 0.191,
      offsetOverPhase: constant(position(settled)),
      size: 0.428,
      sizeOverLifetime: [
        [0, 0.021],
        [0.451, 1],
        [1, 0.023],
      ],
      color: swell(d.hot, d.edge, 0.821),
      render: gleam,
    }),
  );
  for (const side of [-1, 1]) {
    const x = (kind === 'kite' ? 2.072 : 1.469) * side;
    extras.push(
      part({
        ...settingsForPart,
        id: side < 0 ? 'left_rank' : 'right_rank',
        time: ready - 0.148,
        lifetime: 0.971,
        offsetOverPhase: constant(local([x, 0.316, 0.184])),
        velocity: [0, 1.987, 0],
        size: 0.594,
        sizeOverLifetime: [
          [0, 0.063],
          [0.289, 1],
          [0.727, 0.816],
          [1, 0.532],
        ],
        color: swell('#fffac6', d.edge, 0.948),
        render: paint(sprite('upgrade_rise'), 2, 1.156),
      }),
    );
  }
  return defineEffect({
    id: 'level_up/' + d.id,
    style: 'toon',
    duration,
    seed: d.seed,
    rigView: 'elevated',
    taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
    phases: phases(['impact', span], ['linger', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [...parts, ...extras].map((e) => inMetres(e, d.unit)),
  });
}
