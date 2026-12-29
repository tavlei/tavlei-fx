// Fold-out game props. Curves are baked on three rigid axes in FXIR so
// the player and exported animation can sample the same deployment.
import { defineEffect } from './dsl';
import type { Emitter, Vec3 } from './fxir';
import { colors, fade, flat, glow, part, phases, solid, sphere, sprite, stable, swell, tau } from './layers';

type Kind = 'tent' | 'cart' | 'tower' | 'stage';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
const settings = {
  tent: {
    id: 'ridge_tent',
    seed: 13201,
    element: 'fire',
    yaw: -21,
    release: 0.136,
    brace: 1.246,
    ready: 1.786,
    hot: '#ffe9ab',
    edge: '#ff6c31',
  },
  cart: {
    id: 'orchard_cart',
    seed: 13202,
    element: 'nature',
    yaw: -31,
    release: 0.083,
    brace: 1.079,
    ready: 1.674,
    hot: '#fff3a6',
    edge: '#66f1bd',
  },
  tower: {
    id: 'cuckoo_tower',
    seed: 13203,
    element: 'holy',
    yaw: 23,
    release: 0.143,
    brace: 1.163,
    ready: 1.721,
    hot: '#fff2ab',
    edge: '#f59537',
  },
  stage: {
    id: 'moon_stage',
    seed: 13204,
    element: 'arcane',
    yaw: -16,
    release: 0.198,
    brace: 0.843,
    ready: 1.738,
    hot: '#ffe8aa',
    edge: '#b6a2ff',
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
// Ry(yaw) * Rx(pitch) * Rz(roll), expressed in FXIR's intrinsic XYZ order.
// The counter turns around its brass hinge even when the cart faces sideways.
function tilted(pitch: number, yaw: number, roll = 0): Vec3 {
  const a = pitch * rad,
    b = yaw * rad;
  const x = Math.atan2(Math.sin(a), Math.cos(b) * Math.cos(a)) / rad;
  return [
    x + 360 * Math.round((pitch - x) / 360),
    Math.asin(Math.sin(b) * Math.cos(a)) / rad,
    Math.atan2(-Math.sin(b) * Math.sin(a), Math.cos(b)) / rad + roll,
  ];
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
    ...animate(read, [d.release, d.brace, d.ready, ...knots]),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/caravan_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('caravan_' + kind),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}
const sides = [-1, 1];
const bob = (t: number, start: number, rate: number, damping = 4.4) => {
  const s = Math.max(0, t - start);
  return Math.sin(s * rate) * Math.exp(-s * damping) * (1 - ease(t, 2.56, span));
};
const rise = (t: number, start: number, end: number) => ease(t, start, end) + 0.054 * bob(t, end, 17, 7);
function pitchTent() {
  const d = settings.tent;
  const fold = (t: number) => 18 + 38 * rise(t, d.release, d.brace);
  const spine = (t: number): Vec3 => [0, 0.176 + 1.565 * Math.sin(fold(t) * rad), 0];
  return [
    ...sides.map((s) =>
      body('tent', s < 0 ? 'west' : 'east', 'roof', (t) =>
        pose(spine(t), [0, d.yaw + (s < 0 ? 180 : 0), -fold(t)]),
      ),
    ),
    body('tent', 'ridge', 'ridge', (t) => pose(spine(t), [0, d.yaw, 0])),
    body(
      'tent',
      'pennant',
      'flag',
      (t) => {
        const v = ease(t, 0.727, d.ready);
        return pose(turn([0, spine(t)[1] + 0.04, -0.626], d.yaw), [
          0,
          d.yaw + 22 * bob(t, 1.388, 13, 2.1),
          -45 * (1 - v) + 11 * bob(t, d.ready, 15),
        ]);
      },
      [0.727, 1.388],
    ),
    body(
      'tent',
      'lantern',
      'lamp',
      (t) => {
        const roll = -26 * bob(t, 0.189, 7.9, 1.731) + 15 * bob(t, 1.225, 8.1, 2.3);
        return pose(turn([0, spine(t)[1], 1.058], d.yaw), [0, d.yaw, roll]);
      },
      [0.189, 1.225],
    ),
  ];
}
function unfoldCart() {
  const d = settings.cart;
  const height = (t: number) => 1.438 + 0.346 * rise(t, d.release, d.brace);
  return [
    body('cart', 'awning', 'canopy', (t) => pose([0, height(t), 0], [0, d.yaw, 0])),
    body(
      'cart',
      'shelf',
      'counter',
      (t) => {
        const pitch = 90 * ease(t, 0.665, 1.464) + 8 * bob(t, 1.464, 24, 11);
        return pose(turn([0, 0.807, 0.541], d.yaw), tilted(pitch, d.yaw));
      },
      [0.665, 1.464],
    ),
    body(
      'cart',
      'sign',
      'sign',
      (t) =>
        pose(
          turn([0, height(t) + 0.359, 0], d.yaw),
          tilted(
            -88 * (1 - ease(t, 0.61, d.ready)) + 12 * bob(t, d.ready, 14),
            d.yaw - 22 * bob(t, 1.257, 9, 2.9),
          ),
        ),
      [0.61, 1.257],
    ),
  ];
}
function chime() {
  const d = settings.tower;
  const height = (t: number) => 0.762 + 0.532 * rise(t, d.release, d.brace);
  const strike = 1.431;
  const hand = (time: number, name: string, angle: number, z: number) =>
    body(
      'tower',
      name,
      name,
      (t) => {
        const swing = angle * (1 - ease(t, time, strike)) - angle * 0.043 * bob(t, strike, 18, 10);
        return pose(turn([0, height(t) + 0.5, z], d.yaw), [0, d.yaw, swing]);
      },
      [time, strike],
    );
  return [
    body('tower', 'drum', 'drum', (t) => pose([0, height(t) - 0.588, 0], [0, d.yaw, 0])),
    body('tower', 'house', 'head', (t) => pose([0, height(t), 0], [0, d.yaw, 0])),
    hand(0.427, 'minute', 150, 0.691),
    hand(0.427, 'hour', 12.5, 0.652),
    body(
      'tower',
      'cuckoo',
      'bird',
      (t) => {
        const pop = rise(t, strike, d.ready);
        const sing = 0.058 * Math.abs(bob(t, d.ready, 10.6, 1.77));
        return pose(
          turn([0, height(t) + 1.073 + sing, 0.174 + 0.626 * pop], d.yaw),
          tilted(-11 * bob(t, d.ready, 19, 2.6), d.yaw + 33 * bob(t, 1.79, 8, 2.05)),
        );
      },
      [strike, 1.79],
    ),
  ];
}
function premiere() {
  const d = settings.stage;
  const height = (t: number) => 0.452 + 0.351 * rise(t, d.release, d.brace);
  const panels = sides.flatMap((s, j) =>
    Array.from({ length: 4 }, (_, i) => {
      const t0 = 0.704 + 0.052 * i,
        t1 = d.ready - 0.032 * i;
      return body(
        'stage',
        'fold_' + j + '_' + i,
        'drape',
        (t) => {
          const open = rise(t, t0, t1);
          const x = 0.118 + i * 0.227;
          const y = height(t) + 0.041;
          return pose(turn([s * (x + open * (0.718 + i * 0.047 - x)), y, 0.041 + 0.133 * i], d.yaw), [
            0,
            d.yaw,
            0,
          ]);
        },
        [t0, t1],
      );
    }),
  );
  const star = (index: number, x: number, z: number, size: number) =>
    body(
      'stage',
      'star_' + index,
      'star',
      (t) => {
        const sway =
          (index === 0 ? -27 : 24) * bob(t, 0.54 + 0.115 * index, 8.2 / Math.sqrt(size), 1.091) +
          9 * bob(t, 1.551 + 0.071 * index, 12, 2.89);
        return pose(turn([x, height(t) + 1.218, z], d.yaw), [0, d.yaw, sway]);
      },
      [],
      size,
    );
  return [
    body('stage', 'apron', 'lift', (t) => pose([0, height(t), 0], [0, d.yaw, 0])),
    body('stage', 'arch', 'frame', (t) => pose([0, height(t), 0], [0, d.yaw, 0])),
    ...panels,
    body(
      'stage',
      'moon',
      'moon',
      (t) => {
        const sway = 14 * bob(t, 0.232, 5.9, 0.714) - 12 * bob(t, 1.018, 5.9, 1.76);
        // Move the center around the thread attachment, which stays on the rail.
        const at = turn(
          [-0.111 + 0.105 * Math.cos(rad * sway), height(t) + 1.218 + 0.105 * Math.sin(rad * sway), -0.115],
          d.yaw,
        );
        return pose(at, [0, d.yaw, sway]);
      },
      [0.232, 1.018],
    ),
    star(0, -0.51, -0.157, 0.866),
    star(1, 0.151, -0.244, 0.912),
    star(2, 0.439, -0.119, 1.311),
  ];
}

// The three cue emitters double as markers for sound and game logic.
// Sparks stay near the feet so the hands and moving curtains remain legible.
function sparkle(kind: Kind): Emitter[] {
  const d = settings[kind];
  const aims: Record<Kind, Vec3> = {
    tent: [0, 1.192, 1.137],
    cart: [0, 2.485, 0.134],
    tower: [0, 2.372, 1.108],
    stage: [-0.141, 1.418, 0.093],
  };
  const high = turn(aims[kind], d.yaw);
  const half = kind === 'tower' ? 0.694 : kind === 'cart' ? 0.823 : kind === 'tent' ? 1.06 : 0.974;
  const out: Emitter[] = [
    part({
      ...settingsForPart,
      id: 'shade',
      size: stable(half + 2.608),
      maxParticles: 1,
      lifetime,
      offsetOverPhase: constant([0, 0.004, 0]),
      color: solid('#140d23', 0.878),
      render: flat(sprite('caravan_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'release',
      time: d.release,
      size: 1.36,
      maxParticles: 1,
      lifetime: 0.623,
      offsetOverPhase: constant(
        turn([0, kind === 'cart' ? 0.822 : 0.276, kind === 'cart' ? 0.625 : 0.927], d.yaw),
      ),
      sizeOverLifetime: [
        [0, 0.15],
        [0.26, 1],
        [1, 0.323],
      ],
      color: swell(d.hot, d.edge, 0.73),
      render: glow(1.021, 2, sprite('caravan_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'brace',
      time: d.brace,
      size: stable(Math.min(2.445, half * 2.65)),
      maxParticles: 1,
      lifetime: 0.627,
      offsetOverPhase: constant([0, 0.012, 0]),
      sizeOverLifetime: [
        [0, 0.663],
        [0.612, 1.179],
        [1, 1.343],
      ],
      color: fade(d.hot, d.edge, 0.816),
      render: { ...flat(sprite('caravan_ripple'), -2), blend: 'additive' },
    }),
    part({
      ...settingsForPart,
      id: 'ready',
      time: d.ready,
      size: kind === 'tower' ? 0.739 : 1.094,
      maxParticles: 1,
      lifetime: 0.596,
      offsetOverPhase: constant(high),
      color: swell(d.hot, d.edge, kind === 'tent' ? 0.805 : kind === 'tower' ? 0.176 : 0.293),
      render: glow(1.041, 4, sprite('caravan_haze')),
    }),
  ];
  for (const [i, s] of sides.entries()) {
    out.push(
      part({
        ...settingsForPart,
        id: 'chips_' + i,
        time: d.brace,
        offsetOverPhase: constant(turn([s * half, 0.115, 0.424], d.yaw)),
        count: 12,
        lifetime: [0.286, 0.592],
        speed: [0.165, 1.136],
        shape: sphere(0.124),
        gravity: 7,
        velocity: turn([s * 0.657, 1.82, 0.276], d.yaw),
        rotation: [-182, 181],
        size: [0.056, 0.118],
        sizeOverLifetime: [
          [0, 0.315],
          [0.208, 1],
          [0.763, 0.596],
          [1, 0.014],
        ],
        color: fade(d.hot, d.edge, 0.93),
        render: glow(1.124, 3, sprite('caravan_spark')),
      }),
    );
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + 0.116;
    const radius = kind === 'stage' ? 0.452 : kind === 'tent' ? 0.343 : 0.476;
    out.push(
      part({
        ...settingsForPart,
        id: 'glint_' + i,
        time: stable(d.ready + 0.084 * i),
        count: 1,
        maxParticles: 1,
        lifetime: [0.364, 0.501],
        offsetOverPhase: constant([
          high[0] + radius * Math.cos(a),
          high[1] + radius * 0.714 * Math.sin(a),
          high[2] + 0.061,
        ]),
        size: stable(0.104 + 0.043 * (i % 3)),
        sizeOverLifetime: [
          [0, 0.023],
          [0.41, 1],
          [1, 0.008],
        ],
        velocity: [0, 0.281, 0],
        rotation: [-21, 21],
        color: swell(d.hot, d.edge, 0.958),
        render: glow(1.241, 5, sprite('caravan_glint')),
      }),
    );
  }
  return out;
}
export function caravan(kind: Kind) {
  const d = settings[kind];
  const moving = { tent: pitchTent, cart: unfoldCart, tower: chime, stage: premiere };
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
      ...moving[kind](),
      ...sparkle(kind),
    ],
  });
}
