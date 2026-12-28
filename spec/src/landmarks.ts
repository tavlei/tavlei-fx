// Paired construction and destruction cues. Rest transforms are shared.
// The authoring functions sample into FXIR curves, never into engine scripts.
import { defineEffect } from './dsl';
import type { Emitter, Vec3, Fxir } from './fxir';
import {
  colors,
  part,
  paint,
  glow,
  sprite,
  flat,
  phases,
  stable,
  solid,
  fade,
  gradient,
  sphere,
  tau,
  bounce,
} from './layers';
type Curve = NonNullable<Emitter['sizeOverLifetime']>;
type Coat = 'yard' | 'mill' | 'canvas' | 'rampart' | 'dome' | 'lens' | 'timber' | 'tiles';
type Path = [Curve, Curve, Curve];
type Step = { point: Vec3; angle: Vec3; size: number };
type Piece = {
  id: string;
  model: string;
  coat: Coat;
  at: Vec3;
  delay: number;
  approach: Vec3;
  launch: Vec3;
  scale?: number;
  turn?: number;
  pitch?: number;
  spin?: number;
  motion?: 'sail' | 'pendulum' | 'sight' | 'grille' | 'ground';
};
type Landmark = {
  rise: string;
  fall: string;
  element: string;
  seed: number;
  heading: number;
  colors: [string, string, string];
  shard: 'brick' | 'shingle';
  parts: Piece[];
};
const rad = Math.PI / 180;
const sat = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const add = (p: Vec3, q: Vec3): Vec3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
const mul = (p: Vec3, k: number): Vec3 => [k * p[0], k * p[1], k * p[2]];
function yaw([x, y, z]: Vec3, deg: number): Vec3 {
  const c = Math.cos(deg * rad),
    s = Math.sin(deg * rad);
  return [x * c + z * s, y, z * c - x * s];
}
function bearings(heading: number, pitch: number, roll: number): Vec3 {
  if (!pitch) return [0, heading, roll];
  // Rotate the scope in the slot, then slew the whole assembly about Y.
  // Re-express Ry(h) Rx(p) Rz(r) in the FXIR Euler order.
  const s = Math.sin(heading * rad),
    c = Math.cos(heading * rad),
    a = Math.sin(pitch * rad),
    b = Math.cos(pitch * rad);
  return [Math.atan2(a, c * b) / rad, Math.asin(s * b) / rad, roll + Math.atan2(-s * a, c) / rad];
}
const arrival = 2.09,
  blast = 1.78;
function rest(piece: Piece, heading: number): Step {
  return {
    point: yaw(piece.at, heading),
    angle: bearings(heading + (piece.turn ?? 0), piece.pitch ?? 0, piece.spin ?? 0),
    size: piece.scale ?? 1,
  };
}
function assemble(p: Piece, heading: number, t: number): Step {
  const parked = rest(p, heading);
  const u = sat((t - p.delay) / 0.535);
  if (t >= arrival) return parked;
  const into = ease(sat(u / 0.822));
  const bounce = u <= 0.822 ? 0 : Math.sin((Math.PI * (u - 0.822)) / 0.178) * (1 - u) * 0.213;
  const entry = yaw(p.approach, heading);
  const point = add(parked.point, mul(entry, 1 - into));
  point[1] += 0.062 * Math.sin(Math.PI * into) - bounce;
  let headingNow =
    heading + (p.turn ?? 0) + (p.motion === 'ground' || p.motion === 'grille' ? 0 : 14 * (1 - into));
  let pitch = p.pitch ?? 0;
  let roll = (p.spin ?? 0) + (1 - into) * (p.approach[0] < 0 ? 12 : -12);
  const tail = sat((t - p.delay) / (arrival - p.delay));
  if (p.motion === 'sail') {
    // Fix all four pivots to the seated spindle during growth.
    return {
      point: parked.point,
      angle: [0, heading, (p.spin ?? 0) - 108 * (1 - tail)],
      size: parked.size * ease(sat(u / 0.425)),
    };
  }
  if (p.motion === 'sight') {
    headingNow = heading + (p.turn ?? 0) + 51 * (1 - ease(tail));
    pitch *= ease(tail);
  }
  if (p.motion === 'pendulum') roll += 43 * Math.sin(4 * Math.PI * tail) * (1 - tail);
  if (p.motion === 'grille') roll = 0;
  if (p.motion === 'ground') roll = 0;
  return { point, angle: bearings(headingNow, pitch, roll), size: parked.size * ease(sat(u / 0.44)) };
}
function collapse(p: Piece, heading: number, t: number, i: number): Step {
  const parked = rest(p, heading);
  if (p.motion === 'ground') {
    const shrink = ease(sat((t - 1.11) / 0.48));
    return { ...parked, point: mul(parked.point, 1 - shrink), size: parked.size * (1 - shrink) };
  }
  const dt = t - (0.128 + 0.114 * (1 - p.delay / 1.5));
  if (dt <= 0) return parked;
  // Ballistic arcs stop at a shallow bed of rubble. A small second arc
  // conserves the sign of horizontal motion but loses most of its speed.
  const g = 11.8;
  const velocity = yaw(p.launch, heading);
  const floor = Math.min(0.16, parked.point[1] * 0.75);
  const initial = velocity[1];
  const touchdown = (initial + Math.sqrt(initial * initial + 2 * g * (parked.point[1] - floor))) / g;
  const again = Math.max(0, dt - touchdown);
  const travel = Math.min(dt, touchdown) + 0.27 * Math.min(again, 0.23);
  const point = add(parked.point, mul(velocity, travel));
  if (!again) point[1] -= 0.5 * g * dt * dt;
  else point[1] = floor + Math.max(0, 0.205 * (g * touchdown - initial) * again - 0.5 * g * again * again);
  const maxRoll = p.motion === 'sail' ? 305 : 67 + (i % 4) * 19;
  const spin = travel / touchdown;
  const angle = add(parked.angle, [
    spin * (i % 2 ? -52 : 38),
    spin * (i % 2 ? 72 : -62),
    spin * maxRoll * (velocity[0] > 0 ? -1 : 1),
  ]);
  const scale = 1 - 0.68 * ease(sat((dt / touchdown - 0.19) / 0.81)) - 0.32 * ease(sat(again / 0.29));
  return { point, angle, size: parked.size * Math.max(0, scale) };
}

// Recursive linear simplification keeps constant and ballistic segments small.
// Bound the approximation error in the units of each channel.
function curve(samples: number[], epsilon = 0.001): Curve {
  const last = samples.length - 1;
  const value = (j: number) => samples[j]!;
  const key = (j: number): [number, number] => [stable(j / last), stable(value(j))];
  const result: Curve = [key(0)];
  if (samples.every((v) => Math.abs(value(0) - v) < epsilon)) return result;
  function split(a: number, b: number) {
    let worst = epsilon,
      at = -1;
    for (let j = a + 1; j < b; j++) {
      const x = value(a) + ((value(b) - value(a)) * (j - a)) / (b - a);
      const error = Math.abs(value(j) - x);
      if (error > worst) {
        worst = error;
        at = j;
      }
    }
    if (at < 0) {
      result.push(key(b));
      return;
    }
    split(a, at);
    split(at, b);
  }
  split(0, last);
  return result;
}
const axes = [0, 1, 2] as const;
const material = (model: string, coat: Coat): Emitter['render'] => ({
  mode: 'mesh',
  mesh: { file: 'meshes/yard_' + model + '.mesh.json' },
  texture: sprite('yard_' + coat),
  blend: 'opaque',
  intensity: 1,
  cull: 'back',
});
function moving(p: Piece, i: number, heading: number, build: boolean): Emitter {
  const seconds = build ? arrival : blast;
  const duration = build ? 2.46 : 1.96;
  const sample = (t: number) => (build ? assemble(p, heading, t) : collapse(p, heading, t, i));
  const points = Array.from({ length: 129 }, (_, k) => sample((k * seconds) / 128));
  const offset = axes.map((a) => curve(points.map((s) => s.point[a]))) as Path;
  const angles = axes.map((a) =>
    curve(
      points.map((s) => s.angle[a]),
      0.025,
    ),
  ) as Path;
  // The particle size clock runs for its lifetime. Phase tracks reach
  // the handoff first. The settled model stays in place until the end.
  const scales = curve(
    points.map((s) => s.size),
    0.0005,
  ).map(([t, v]) => [stable((t * seconds) / duration), v]) as Curve;
  return part({
    id: 'part_' + p.id,
    phase: build ? 'anticipation' : 'impact',
    anchor: 'target',
    space: 'local',
    maxParticles: 1,
    lifetime: duration,
    size: 1,
    color: solid('#ffffff'),
    sizeOverLifetime: scales,
    offsetOverPhase: offset,
    rotation3dOverPhase: angles,
    render: material(p.model, p.coat),
  });
}
const at = ([x, y, z]: Vec3): Path => [[[0, x]], [[0, y]], [[0, z]]];

function accents(design: Landmark, build: boolean): Emitter[] {
  const [dust, mid, high] = design.colors;
  const petal = design.element === 'nature';
  const gate = design.element === 'earth';
  const phase = build ? 'anticipation' : 'impact';
  const origin = at([0, 0.119, 0]);
  const burst = at([0, 0.87, 0.125]);
  const atRest = build ? 1.58 : 0.294;
  const tint = gradient([0, high, 1], [0.24, mid, 0.95], [0.79, dust, 0.62], [1, dust, 0]);
  // Share one billboard batch. A broad vertical circle would send half the
  // debris below the floor, so use three short plumes at the slab contacts.
  const debris = [-1, 0, 1].map((side, i) =>
    part({
      id: 'dust_' + i,
      phase,
      anchor: 'target',
      offsetOverPhase: at([side * (gate ? 0.98 : 0.692), 0.291, side === 0 ? 0.884 : 0.392]),
      lifetime: build ? [0.38, 0.53] : [0.62, 0.91],
      size: build ? [0.18, 0.34] : [0.32, 0.57],
      color: gradient([0, mid, 0.32], [0.18, dust, 0.63], [0.56, dust, 0.41], [1, dust, 0]),
      sizeOverLifetime: [
        [0, 0.225],
        [0.3, 1],
        [0.72, 1.27],
        [1, 1.44],
      ],
      rotation: [0, 360],
      bursts: build
        ? [
            { time: 0.372, count: 5 },
            { time: 0.82, count: 3 },
            { time: 1.31, count: 2 },
          ]
        : [
            { time: 0.205, count: 6 },
            { time: 0.691, count: 4 },
            { time: 1.06, count: 3 },
          ],
      shape: sphere(0.16),
      speed: [0.07, 0.23],
      velocity: [side * (build ? 0.18 : 0.42), build ? 0.32 : 0.47, side === 0 ? 0.113 : 0],
      render: paint(sprite('yard_dust'), 0),
    }),
  );
  const glints = part({
    id: 'flecks',
    phase,
    anchor: 'target',
    offsetOverPhase: build ? at([0, 0.61, 0.585]) : burst,
    lifetime: build ? [0.414, 0.72] : [0.536, 0.912],
    size: petal ? [0.062, 0.139] : build ? [0.045, 0.131] : [0.026, 0.108],
    rotation: [0, 354],
    sizeOverLifetime: [
      [0, 0.2],
      [0.17, 1],
      [0.68, 0.92],
      [1, 0.005],
    ],
    color: petal ? fade('#fff8ea', '#f98d9c') : tint,
    bursts: build
      ? [
          { time: 0.33, count: 9 },
          { time: 0.76, count: 11 },
          { time: 1.21, count: 14 },
          { time: 1.68, count: 15 },
        ]
      : [
          { time: 0.179, count: 21 },
          { time: 0.419, count: 13 },
          { time: 0.762, count: 16 },
        ],
    shape: build ? sphere(0.507) : sphere(0.422),
    speed: build ? [0.066, 0.295] : [0.31, 1.152],
    velocity: [0, build ? 2.58 : 1.162, 0],
    gravity: build ? 1.09 : 2.85,
    render: paint(sprite(petal ? 'yard_petals' : build ? 'yard_glint' : 'yard_spark'), 3, 1.22),
  });
  const ring = part({
    id: 'ripple',
    phase,
    anchor: 'target',
    offsetOverPhase: origin,
    bursts: build
      ? [
          { time: 0.069, count: 1 },
          { time: 1.532, count: 1 },
        ]
      : [{ time: 0.128, count: 1 }],
    lifetime: build ? 0.487 : 0.429,
    size: build ? 2.927 : 3.32,
    sizeOverLifetime: [
      [0, 0.24],
      [0.28, 0.78],
      [0.63, 0.91],
      [1, 1],
    ],
    color: gradient([0, high, 0.88], [0.38, mid, 0.91], [0.78, mid, 0.37], [1, mid, 0]),
    render: flat('ring_hard', -1, 1.32),
  });
  if (build) {
    const seal = part({
      id: 'completion',
      phase,
      anchor: 'target',
      offsetOverPhase: at([-0.4, 1.732, 0.858]),
      time: atRest,
      lifetime: 0.625,
      size: 0.627,
      sizeOverLifetime: [
        [0, 0.03],
        [0.16, 1],
        [0.74, 0.277],
        [1, 0.012],
      ],
      color: fade(high, mid),
      render: glow(1.56, 2, sprite('yard_glint')),
    });
    return gate ? [...debris, glints, seal] : [...debris, glints, ring, seal];
  }
  // Mesh fragments use their own initial velocities and the shared ground plane.
  const pieces = part({
    id: 'chips',
    phase,
    anchor: 'target',
    offsetOverPhase: burst,
    lifetime: [0.712, 1.269],
    size: [0.31, 0.72],
    color: solid('#ffffff'),
    bursts: [
      { time: 0.188, count: 12 },
      { time: 0.401, count: 9 },
    ],
    sizeOverLifetime: [
      [0, 0.38],
      [0.17, 1],
      [0.68, 0.83],
      [1, 0],
    ],
    shape: sphere(0.352),
    speed: [0.719, 1.56],
    gravity: 6.6,
    collision: bounce,
    velocity: [0, 1.44, 0],
    rotation3d: [
      [0, 360],
      [0, 360],
      [0, 360],
    ],
    render: material(design.shard, design.shard === 'brick' ? 'rampart' : 'mill'),
  });
  const spark = part({
    id: 'burst',
    phase,
    anchor: 'target',
    offsetOverPhase: at([0, 1.017, 0.874]),
    lifetime: 0.386,
    time: atRest - 0.13,
    size: 1.792,
    color: tint,
    sizeOverLifetime: [
      [0, 0.06],
      [0.134, 1],
      [0.43, 0.705],
      [1, 0.006],
    ],
    render: glow(1.58, 1, 'flash'),
  });
  // Leave one batch free on the 12-piece gate. Its full-width foundation
  // already marks the blast radius.
  return gate ? [...debris, glints, spark, pieces] : [...debris, glints, ring, spark, pieces];
}

export function landmark(plan: Landmark, build: boolean): Fxir {
  const role = build ? 'spawn' : 'explosion';
  const duration = build ? 2.436 : 1.935;
  return defineEffect({
    id: role + '/' + (build ? plan.rise : plan.fall),
    style: 'toon',
    taxonomy: {
      role,
      attach: build ? ['unit', 'point'] : ['point'],
      lifecycle: 'one_shot',
      intensity: build ? 'basic' : 'game_changer',
      perf: 'pc',
    },
    duration,
    seed: plan.seed + (build ? 0 : 4),
    phases: build
      ? phases(['anticipation', arrival], ['impact', 2.24], ['dissipation', duration])
      : phases(['impact', blast], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: plan.element,
    elements: colors(plan.element),
    emitters: [...plan.parts.map((p, i) => moving(p, i, plan.heading, build)), ...accents(plan, build)],
    lights: [
      {
        id: 'halo',
        phase: build ? 'anticipation' : 'impact',
        anchor: 'target',
        color: plan.colors[1],
        range: 2.185,
        intensity: build
          ? [
              [0, 0],
              [0.19, 1.51],
              [0.58, 0.22],
              [0.855, 1.67],
              [1, 0],
            ]
          : [
              [0, 0],
              [0.098, 5.47],
              [0.214, 2.01],
              [0.61, 0],
              [1, 0],
            ],
      },
    ],
  });
}

function piece(
  model: string,
  coat: Coat,
  at: Vec3,
  delay: number,
  approach: Vec3,
  launch: Vec3,
  options: Partial<Pick<Piece, 'id' | 'turn' | 'pitch' | 'spin' | 'scale' | 'motion'>> = {},
): Piece {
  return { id: model, model, coat, at, delay, approach, launch, ...options };
}
const base = (wide = false) =>
  piece(wide ? 'long_court' : 'round_court', 'yard', [0, 0.111, 0], 0, [0, 0.341, 0], [0, 0, 0], {
    motion: 'ground',
  });
const pair = (fn: (side: number, label: string) => Piece[]) =>
  [-1, 1].flatMap((s) => fn(s, s === -1 ? 'left' : 'right'));

export const windmill: Landmark = {
  rise: 'raise_windmill',
  fall: 'windmill_burst',
  element: 'wind',
  seed: 12701,
  heading: -18,
  colors: ['#e4bd94', '#f8c539', '#fff5b2'],
  shard: 'shingle',
  parts: [
    base(),
    piece('mill_base', 'mill', [0, 0.588, 0], 0.163, [-0.66, 0.635, 0], [-0.728, 1.114, -0.28]),
    piece('mill_deck', 'mill', [0, 0.965, 0], 0.344, [0.975, 0.354, 0], [0.354, 1.824, 0.5]),
    piece('mill_top', 'mill', [0, 1.382, 0], 0.583, [0, 1.159, 0], [0.826, 2.063, -0.239]),
    piece('mill_cap', 'mill', [0, 1.947, 0], 0.818, [0.407, 0.476, 0.102], [-1.253, 1.121, 0.321]),
    piece('mill_axle', 'mill', [0, 1.531, 0.745], 1.006, [0, 0.337, 0.449], [0.64, 1.473, 0.533]),
    ...Array.from({ length: 4 }, (_, i) => {
      const a = (i * tau) / 4 + 0.51,
        x = Math.cos(a),
        y = Math.sin(a);
      return piece(
        'mill_sail',
        'canvas',
        [0, 1.531, 0.92],
        1.414,
        [0, 0, 0],
        [x * 1.387, 1.513 + y * 0.653, 0.45 + 0.153 * i],
        { id: 'sail_' + i, spin: i * 90 + 31, motion: 'sail' },
      );
    }),
  ],
};

export const gatehouse: Landmark = {
  rise: 'raise_gatehouse',
  fall: 'gatehouse_breach',
  element: 'earth',
  seed: 12702,
  heading: 11,
  colors: ['#afa7a0', '#ff9b44', '#ffe39b'],
  shard: 'brick',
  parts: [
    base(true),
    piece('gate_stile', 'rampart', [0, 0.523, 0], 0.121, [0, 0.742, 0], [-0.146, 1.773, -0.641]),
    ...pair((s, label) => [
      piece(
        'gate_pier',
        'rampart',
        [s * 0.975, 0.798, 0],
        0.288 + 0.08 * s,
        [s * 0.383, 0.64, 0],
        [s * 0.537, 1.301, -0.368],
        { id: label + '_tower' },
      ),
      piece(
        'gate_crown',
        'rampart',
        [s * 0.975, 1.479, 0],
        0.606 + 0.06 * s,
        [s * 0.112, 0.825, 0],
        [s * 0.497, 2.008, 0.258],
        { id: label + '_battlements' },
      ),
      piece(
        'gate_wedge',
        'rampart',
        [s * 0.43, 1.273, 0],
        0.69 + 0.08 * s,
        [s * 0.409, 0.742, 0],
        [s * 0.94, 1.712, -0.453],
        { id: label + '_span', turn: s === -1 ? 180 : 0 },
      ),
      piece(
        'gate_standard',
        'rampart',
        [s * 0.975, 1.606, 0],
        1.123 + 0.054 * s,
        [s * 0.32, 0.497, 0.234],
        [s * 0.6, 1.965, 0.268],
        { id: label + '_banner', turn: s === 1 ? 0 : 180 },
      ),
    ]),
    piece('gate_key', 'rampart', [0, 1.505, 0], 0.982, [0, 1.153, 0], [0.454, 2.526, 0.745]),
    piece('gate_grille', 'rampart', [0, 0.759, -0.042], 1.328, [0, 1.44, 0], [-0.416, 2.26, 1.248], {
      motion: 'grille',
    }),
  ],
};

export const dome: Landmark = {
  rise: 'raise_star_dome',
  fall: 'star_dome_rupture',
  element: 'tech',
  seed: 12703,
  heading: -31,
  colors: ['#91a3ca', '#75e3ff', '#fffdcb'],
  shard: 'brick',
  parts: [
    base(),
    piece('dome_pier', 'dome', [0, 0.658, 0], 0.19, [0, 0.887, 0], [-0.39, 1.27, -0.208]),
    piece('dome_ring', 'dome', [0, 1.208, 0], 0.394, [0.488, 0.916, 0], [0.649, 1.745, 0.279]),
    ...pair((s, label) => [
      piece(
        s === -1 ? 'dome_west' : 'dome_east',
        'dome',
        [0, 1.246, 0],
        0.746,
        [s * 0.65, 0.588, 0],
        [s * 1.457, 1.93, -0.46],
        { motion: 'sight' },
      ),
    ]),
    piece('dome_scope', 'lens', [0, 1.473, 0], 0.746, [0, 0.524, 0.184], [-0.696, 1.09, 0.58], {
      motion: 'sight',
      pitch: -28,
    }),
    piece('dome_finial', 'dome', [0, 2.197, 0], 1.215, [0, 0.311, 0], [0.737, 1.475, 0.128]),
  ],
};
export const teahouse: Landmark = {
  rise: 'raise_tea_house',
  fall: 'tea_house_fall',
  element: 'nature',
  seed: 12704,
  heading: -16,
  colors: ['#ffc195', '#fb9956', '#ffeba6'],
  shard: 'shingle',
  parts: [
    base(),
    piece('tea_veranda', 'timber', [0, 0.325, 0], 0.139, [0.565, 0.433, 0], [0.5, 1.119, -0.343]),
    piece('tea_hall', 'timber', [0, 0.852, 0], 0.35, [-0.741, 0.665, 0], [-0.704, 1.486, -0.556]),
    piece('tea_eaves', 'tiles', [0, 1.407, 0], 0.616, [0, 0.71, 0], [0.712, 1.404, 0.191]),
    piece('tea_hall', 'timber', [0, 1.824, 0], 0.839, [0.465, 0.654, 0], [-0.949, 1.843, -0.266], {
      id: 'top_hall',
      scale: 0.642,
    }),
    piece('tea_eaves', 'tiles', [0, 2.184, 0], 1.095, [0, 0.337, 0], [0.977, 1.428, -0.133], {
      id: 'top_roof',
      scale: 0.717,
    }),
    piece('tea_pinnacle', 'tiles', [0, 2.515, 0], 1.309, [0, 0.129, 0], [0.077, 0.734, 0.555], {
      scale: 0.78,
    }),
    ...pair((s, label) => [
      piece(
        'tea_light',
        'timber',
        [s * 0.776, 1.342, 0.816],
        0.977 + 0.053 * s,
        [s * 0.39, 0.24, 0.373],
        [s * 0.867, 2.154, 0.617],
        { id: label + '_lantern', motion: 'pendulum', scale: 0.82 },
      ),
    ]),
  ],
};
