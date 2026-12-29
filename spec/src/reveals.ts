// The opening, central reveal and follow-through are all part of the
// same one-shot. A game can also keep a rigid GLB at its final pose.
import { defineEffect } from './dsl';
import type { Emitter, Vec3 } from './fxir';
import {
  colors,
  fade,
  flat,
  glow,
  gradient,
  part,
  phases,
  solid,
  sphere,
  sprite,
  stable,
  swell,
  tau,
} from './layers';

type Kind = 'coffer' | 'mimic' | 'lotus' | 'shrine';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
const settings = {
  coffer: {
    id: 'coin_coffer',
    seed: 13101,
    element: 'holy',
    color: '#ffb33a',
    hot: '#fff490',
    yaw: -17,
    open: 0.237,
    reveal: 0.568,
    accent: 1.514,
  },
  mimic: {
    id: 'mimic_snap',
    seed: 13102,
    element: 'dark',
    color: '#e62a72',
    hot: '#ff9449',
    yaw: 15,
    open: 0.215,
    reveal: 0.53,
    accent: 0.949,
  },
  lotus: {
    id: 'lotus_geode',
    seed: 13103,
    element: 'nature',
    color: '#4ee69a',
    hot: '#fff49b',
    yaw: 0,
    open: 0.168,
    reveal: 0.738,
    accent: 1.382,
  },
  shrine: {
    id: 'sun_shrine',
    seed: 13104,
    element: 'fire',
    color: '#f46a31',
    hot: '#ffeb86',
    yaw: 0,
    open: 0.206,
    reveal: 0.793,
    accent: 1.649,
  },
};
const rad = Math.PI / 180;
const span = 2.6,
  lifetime = 2.683,
  duration = 2.7;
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
// A lid can swing past vertical while the side of the prop stays visible.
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
  const times = [...new Set([...Array.from({ length: 157 }, (_, i) => i / 60), ...extra].map(stable))].sort(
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
function body(kind: Kind, id: string, mesh: string, read: Track, knots: number[] = []): Emitter {
  const d = settings[kind];
  return part({
    ...settingsForPart,
    id: 'part_' + id,
    lifetime,
    size: 1,
    maxParticles: 1,
    sizeOverLifetime: [
      [0, 1],
      [1, 1],
    ],
    color: solid('#ffffff'),
    ...animate(read, [d.open, d.reveal, d.accent, ...knots]),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/reveal_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('reveal_' + kind),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}
// Each coin leaves from below the pile, clears the front board and
// lands twice. It ends on its face, not on the circular bounding sphere.
function coins(i: number): Emitter {
  const d = settings.coffer;
  const sign = i % 2 ? -1 : 1;
  const group = Math.floor(i / 2);
  const t0 = d.reveal + i * 0.036;
  const g = 9.71,
    h = 0.602,
    rest = 0.034,
    up = 4.44 + 0.316 * group + 0.154 * (i % 2);
  const hit = (up + Math.sqrt(up * up + 2 * g * (h - 0.122))) / g;
  const rebound = (g * hit - up) * 0.326;
  const second = (2 * rebound) / g;
  const curve = (t: number) => {
    const age = Math.max(0, t - t0);
    const a = Math.min(hit, age);
    const b = Math.min(second, Math.max(0, age - hit));
    const settled = ease(age, hit + second, hit + second + 0.225);
    const travel = a + 0.52 * b + settled * 0.079;
    const start = 0.143 + 0.163 * group;
    const x = sign * (start + travel * (0.172 + 0.172 * group));
    const z = 0.04 + travel * (1.078 - 0.152 * group);
    const height = h + up * a - 0.5 * g * a * a + b * (rebound - 0.5 * g * b);
    const pitch = 12 + i * 8 + travel * (432 + i * 18);
    const flat = 630 + 180 * group;
    const angle = pitch + (flat - pitch) * settled;
    const floor = 0.115 * Math.abs(Math.cos(angle * rad)) + rest * Math.abs(Math.sin(angle * rad));
    const y = Math.max(floor, height - (0.122 - rest) * settled);
    return pose(turn([x, y, z], d.yaw), tilted(angle, d.yaw, sign * (12 + travel * 204)));
  };
  return body('coffer', 'coin_' + i, 'coin', curve, [
    t0,
    t0 + hit,
    t0 + hit + second,
    t0 + hit + second + 0.225,
  ]);
}
function chest() {
  const d = settings.coffer;
  const lid = body(
    'coffer',
    'lid',
    'lid',
    (t) => {
      const angle =
        2.4 * ease(t, 0.094, 0.159) -
        2.4 * ease(t, 0.159, d.open) +
        113 * ease(t, d.open, 0.627) -
        16 * ease(t, 0.627, 0.797) +
        5 * ease(t, 0.797, 0.938) -
        1.7 * ease(t, 0.938, 1.14);
      return pose(turn([0, 0.757, -0.632], d.yaw), tilted(-angle, d.yaw));
    },
    [0.094, 0.159, 0.627, 0.797, 0.938, 1.14],
  );
  return [lid, ...Array.from({ length: 6 }, (_, i) => coins(i))];
}
function creature() {
  const d = settings.mimic;
  const jaw = body(
    'mimic',
    'jaw',
    'jaw',
    (t) => {
      const angle =
        5 * ease(t, 0.083, d.open) +
        56 * ease(t, d.open, d.reveal) -
        6 * ease(t, d.reveal, 0.662) +
        8 * ease(t, 0.662, 0.814) -
        63 * ease(t, 0.814, d.accent) +
        9 * ease(t, d.accent, 1.023) -
        9 * ease(t, 1.023, 1.123) +
        49 * ease(t, 1.288, 1.798) -
        9 * ease(t, 1.798, 1.974) +
        3 * ease(t, 1.974, 2.22);
      return pose(turn([0, 0.869, -0.563], d.yaw), tilted(-angle, d.yaw));
    },
    [0.083, 0.662, 0.814, 1.023, 1.123, 1.288, 1.798, 1.974, 2.22],
  );
  const eye = body('mimic', 'brow', 'brow', (t) => {
    const hidden = ease(t, 0.071, d.open) - ease(t, 0.811, 0.908) + ease(t, 1.018, 1.12);
    return pose(turn([0, 0.311, 0.846 - 0.562 * hidden], d.yaw), [0, d.yaw, 0]);
  });
  const tongue = body('mimic', 'tongue', 'tongue', (t) => {
    const flick = ease(t, 0.403, 0.602) - ease(t, 0.683, 0.864) + ease(t, 1.582, 1.839);
    const curl = 7 * Math.sin(t * 26) * flick;
    return pose(
      turn([0, 0.348 + 0.548 * flick, -0.287 + 0.67 * flick], d.yaw),
      tilted(5 + curl, d.yaw + 21 * flick),
    );
  });
  return [jaw, eye, tongue];
}
function blossom() {
  const d = settings.lotus;
  const petals = Array.from({ length: 6 }, (_, i) => {
    const yaw = 60 * i - 90;
    const hinge = turn([0.442, 0.408, 0], yaw);
    const delay = 0.095 * (i % 2) + 0.041 * (i % 3);
    return body(
      'lotus',
      'petal_' + i,
      'petal',
      (t) => {
        const u = t - delay;
        const angle =
          1.48 * ease(u, 0, d.open) -
          84 * ease(u, d.open, 0.813) +
          9.1 * ease(u, 0.813, 1.084) -
          4.3 * ease(u, 1.084, 1.314) +
          1.21 * ease(u, 1.314, 1.623);
        return pose(hinge, [0, yaw, angle]);
      },
      [d.open + delay, 0.813 + delay, 1.084 + delay, 1.314 + delay, 1.623 + delay],
    );
  });
  const stone = body('lotus', 'heart', 'heart', (t) => {
    const rise = ease(t, 0.515, d.accent),
      spin = ease(t, 0.291, 2.55);
    return pose(
      [0, 0.956 + rise * 0.862 + 0.067 * Math.sin((t - d.accent) * 6) * rise, 0],
      [5 * rise * Math.sin(t * 4), 312 * spin, 7 * rise * Math.cos(t * 3)],
    );
  });
  return [...petals, stone];
}
function temple() {
  const d = settings.shrine;
  // Sample the sun and both bearings on the same clock. Otherwise an
  // extra knot in a wing can put the axle ahead of the rising hub.
  const bearings = [1.294, 1.452, 1.658, 1.829, 1.871, 2.095, 2.32];
  const level = (t: number) =>
    1.123 + 1.038 * ease(t, d.reveal, 1.452) - 0.092 * ease(t, 1.452, 1.658) + 0.03 * ease(t, 1.658, 1.829);
  const parts = [];
  for (const side of [-1, 1]) {
    const label = side === -1 ? 'left' : 'right';
    const door = body('shrine', label, label, (t) => {
      const u = t - (side + 1) * 0.042;
      const angle = 99 * ease(u, d.open, 0.748) - 8 * ease(u, 0.748, 0.909) + 2 * ease(u, 0.909, 1.057);
      return pose([side * 0.555, 0.271, 0.425], [0, side * angle, 0]);
    });
    const wing = body(
      'shrine',
      'fan_' + label,
      'fan_' + label,
      (t) => {
        const angle =
          -85 +
          102 * ease(t, 1.294, d.accent) -
          29 * ease(t, d.accent, 1.871) +
          13 * ease(t, 1.871, 2.095) -
          2 * ease(t, 2.095, 2.32);
        return pose([side * 0.244, level(t), -0.087], [0, 0, side * angle]);
      },
      bearings,
    );
    parts.push(door, wing);
  }
  parts.push(
    body('shrine', 'sun', 'sun', (t) => pose([0, level(t), 0], [0, 0, 76 * ease(t, 0.959, 2.46)]), bearings),
  );
  return parts;
}

function sparkle(kind: Kind): Emitter[] {
  const d = settings[kind],
    f = kind === 'lotus',
    m = kind === 'mimic',
    s = kind === 'shrine';
  const base: Vec3 = [0, 0.004, 0];
  const low: Vec3 = turn([0, s ? 0.93 : f ? 0.63 : m ? 0.727 : 0.754, m ? 0.534 : s ? 0.379 : 0.304], d.yaw);
  const high: Vec3 = turn(
    [0, s ? 2.095 : f ? 1.85 : m ? 0.809 : 1.195, s ? 0.333 : m ? 0.683 : 0.978],
    d.yaw,
  );
  const chipColor = kind === 'lotus' ? '#ff8ab2' : d.hot;
  const out: Emitter[] = [
    part({
      ...settingsForPart,
      id: 'shade',
      size: 2.883,
      maxParticles: 1,
      lifetime,
      offsetOverPhase: constant(base),
      color: solid('#120d24', 0.856),
      render: flat(sprite('reveal_haze'), -3),
    }),
    part({
      ...settingsForPart,
      id: 'unlock',
      time: d.open,
      size: 1.368,
      maxParticles: 1,
      lifetime: 0.611,
      offsetOverPhase: constant(low),
      sizeOverLifetime: [
        [0, 0.233],
        [0.31, 1],
        [1, 0.52],
      ],
      color: swell(d.hot, d.color, 0.815),
      render: glow(1.123, 3, sprite('reveal_haze')),
    }),
    part({
      ...settingsForPart,
      id: 'release',
      time: d.reveal,
      size: 2.239,
      maxParticles: 1,
      lifetime: 0.64,
      offsetOverPhase: constant([0, 0.013, 0]),
      sizeOverLifetime: [
        [0, 0.291],
        [0.54, 0.884],
        [1, 1.257],
      ],
      color: fade(d.hot, d.color, 0.741),
      render: { ...flat(sprite('reveal_ripple'), -2), blend: 'additive' },
    }),
    part({
      ...settingsForPart,
      id: 'accent',
      time: d.accent,
      size: m ? 0.981 : 1.316,
      maxParticles: 1,
      lifetime: 0.464,
      offsetOverPhase: constant(high),
      color: swell(chipColor, d.color, 0.751),
      render: glow(1.18, 4, sprite('reveal_haze')),
    }),
  ];
  for (const [i, side] of [-1, 1].entries()) {
    const point: Vec3 = [low[0] + side * (f ? 0.359 : s ? 0.189 : 0.268), low[1], low[2]];
    out.push(
      part({
        ...settingsForPart,
        id: 'chips_' + i,
        time: m ? d.accent : d.reveal,
        count: s ? 11 : 14,
        offsetOverPhase: constant(point),
        lifetime: m ? [0.192, 0.437] : [0.423, 0.829],
        speed: [0.117, 1.238],
        shape: sphere(0.162),
        gravity: m ? 7.46 : 5.74,
        velocity: [side * (m ? 1.93 : 0.865), m ? 0.975 : s ? 1.19 : 2.195, 0.219],
        rotation: [-180, 180],
        size: [0.055, 0.143],
        sizeOverLifetime: [
          [0, 0.54],
          [0.163, 1],
          [0.653, 0.793],
          [1, 0.08],
        ],
        color: fade(chipColor, d.color, 0.942),
        render: glow(1.06, 3, sprite('reveal_spark')),
      }),
    );
  }
  // Petals release two fine spirals of pollen. Their trails turn around
  // the exposed stone without rotating the contact shadow on the ground.
  if (f) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const start = d.reveal + j * 0.067;
        const path = animate(
          (t) => {
            const v = clamp((t - start) / 1.32);
            const a = side * 0.5 * Math.PI + v * tau * 1.325 - j * 0.11;
            const radius = 0.674 - 0.324 * ease(v, 0, 0.914);
            return pose([Math.cos(a) * radius, 0.635 + 1.388 * v, Math.sin(a) * radius]);
          },
          [start, start + 1.32],
        );
        out.push(
          part({
            ...settingsForPart,
            id: 'pollen_' + (side < 0 ? 'a_' : 'b_') + j,
            time: stable(start),
            lifetime: 1.32,
            maxParticles: 1,
            offsetOverPhase: path.offsetOverPhase,
            size: stable(0.108 - 0.016 * j),
            color: swell('#fff6ad', '#ff8ab2', 0.963),
            render: glow(1.286, 3, sprite('reveal_spark')),
          }),
        );
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9;
    const at: Vec3 =
      f || s
        ? [1.12 * Math.cos(a), high[1] - 0.232 + 0.495 * Math.sin(a), 0.583]
        : [Math.cos(a) * 1.106, 1.23 + Math.sin(a) * 0.677, 0.905];
    out.push(
      part({
        ...settingsForPart,
        id: 'glint_' + i,
        time: stable(d.reveal + (s ? 0.121 : m ? 0.061 : 0.091) * i),
        count: 1,
        maxParticles: 1,
        lifetime: [0.364, 0.544],
        offsetOverPhase: constant(at),
        size: stable((m ? 0.12 : 0.151) + 0.052 * (i % 3)),
        sizeOverLifetime: [
          [0, 0.023],
          [0.41, 1],
          [1, 0.01],
        ],
        velocity: [0, m ? -0.236 : 0.303, 0],
        rotation: [-21, 21],
        color: swell(d.hot, chipColor, 1),
        render: glow(1.291, 5, sprite('reveal_glint')),
      }),
    );
  }
  return out;
}

export function reveal(kind: Kind) {
  const d = settings[kind];
  const moving = { coffer: chest, mimic: creature, lotus: blossom, shrine: temple };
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
