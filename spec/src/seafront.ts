// The authoring pass samples animation and floor contact into ordinary
// FXIR. No game-side physics, mesh queries or custom shader are needed.
import { readFileSync } from 'node:fs';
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
  bounce,
} from './layers';
type Curve = NonNullable<Emitter['sizeOverLifetime']>;

type Coat = 'pier' | 'opera' | 'cannery' | 'dock' | 'clock';
type Path = [Curve, Curve, Curve];
type Step = { point: Vec3; angle: Vec3; size: number };
type Motion =
  | 'slab'
  | 'slide'
  | 'panel'
  | 'hang'
  | 'flipper'
  | 'lever'
  | 'hand'
  | 'float'
  | 'raise'
  | 'hinge'
  | 'seal';
type Piece = {
  id: string;
  model: string;
  coat: Coat;
  at: Vec3;
  delay: number;
  approach: Vec3;
  launch: Vec3;
  motion: Motion;
  spin: number;
  angularVelocity: Vec3;
  release: number;
};
type Plan = {
  rise: string;
  fall: string;
  element: string;
  seed: number;
  heading: number;
  colors: [string, string, string];
  pieces: Piece[];
  accent: Vec3;
  chip: 'tile' | 'board';
  coat: Coat;
};
const assembly = 2.4,
  breaking = 1.96;
const turn = 2 * Math.PI;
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

function rotated(p: Vec3, [a, b, c]: Vec3): Vec3 {
  const x = p[0] * Math.cos(c * rad) - p[1] * Math.sin(c * rad);
  const y = p[0] * Math.sin(c * rad) + p[1] * Math.cos(c * rad);
  const [h, , v] = yaw([x, y, p[2]], b);
  return [h, y * Math.cos(a * rad) - v * Math.sin(a * rad), y * Math.sin(a * rad) + v * Math.cos(a * rad)];
}
function seated(piece: Piece, heading: number): Step {
  return { point: yaw(piece.at, heading), angle: [0, heading, piece.spin], size: 1 };
}
function construct(p: Piece, heading: number, t: number): Step {
  const rest = seated(p, heading);
  const u = sat((t - p.delay) / 0.571),
    f = ease(u),
    tail = sat((t - p.delay) / (assembly - p.delay));
  if (t >= assembly) return rest;
  const kick = Math.sin(turn * 1.55 * u) * u * (1 - u);
  const size = ease(sat(u / 0.7));
  const swing = Math.sin(turn * 1.75 * tail) * (1 - tail) ** 2;
  const shift = add(rest.point, mul(yaw(p.approach, heading), 1 - f));
  let roll = p.spin,
    twist = heading;
  switch (p.motion) {
    case 'slab':
      return { ...rest, size: ease(sat(u / 0.662)) };
    case 'panel': {
      // Seven ribs are indexed from the same fold on the back wall.
      // Keep them separated in depth while the fan is narrow.
      const v = ease(sat(tail * 1.25));
      return {
        point: add(rest.point, yaw([0, 0, 0.0029 * p.spin * (1 - v)], heading)),
        angle: [0, heading, p.spin * v],
        size: ease(sat(u / 0.817)),
      };
    }
    case 'slide':
      break;
    case 'raise':
      shift[1] += 0.102 * Math.sin(f * Math.PI);
      break;
    case 'hang':
      roll += 51 * swing;
      break;
    case 'flipper':
      roll += p.at[0] > 0 ? 44 * swing : -44 * swing;
      break;
    case 'lever':
      roll += (p.at[0] > 0 ? 1 : -1) * (71 * (1 - ease(sat(1.34 * tail))) + 22 * swing);
      break;
    case 'hand':
      roll += 217 * (1 - ease(sat(1.19 * tail))) + 9 * swing;
      break;
    case 'float':
      shift[1] += 0.019 * Math.sin(turn * 2 * tail) * (1 - tail);
      roll += 6 * swing;
      break;
    case 'hinge':
      roll += -29 * (1 - f) + 23 * swing;
      break;
    case 'seal':
      twist += 24 * (1 - f);
      roll += 14 * kick;
      break;
  }
  return { point: shift, angle: [0, twist, roll], size };
}
type Solid = { points: number[]; center: Vec3 };
const cache = new Map<string, Solid>();
function profile(model: string): Solid {
  const prior = cache.get(model);
  if (prior) return prior;
  const { positions } = JSON.parse(
    readFileSync(new URL('../../meshes/seafront_' + model + '.mesh.json', import.meta.url), 'utf8'),
  ) as { positions: number[] };
  const lo: Vec3 = [Infinity, Infinity, Infinity],
    hi: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const axis = (i % 3) as 0 | 1 | 2;
    lo[axis] = Math.min(positions[i]!, lo[axis]);
    hi[axis] = Math.max(positions[i]!, hi[axis]);
  }
  const center = mul(add(lo, hi), 0.5);
  const solid = { points: positions.map((v, i) => v - center[i % 3]!), center };
  cache.set(model, solid);
  return solid;
}
// The floor distance is the negative minimum world Y of actual mesh
// vertices around the local box center. Row 2 of Rx Ry Rz is sufficient.
function clearance(pts: number[], [x, y, z]: Vec3) {
  const cx = Math.cos(x * rad),
    sx = Math.sin(x * rad),
    sy = Math.sin(y * rad),
    cy = Math.cos(y * rad),
    cz = Math.cos(z * rad),
    sz = Math.sin(z * rad);
  const a = cx * sz + sx * sy * cz,
    b = cx * cz - sx * sy * sz,
    c = -sx * cy;
  let low = Infinity;
  for (let i = 0; i < pts.length; i += 3)
    low = Math.min(low, pts[i]! * a + pts[i + 1]! * b + pts[i + 2]! * c);
  return -low;
}
const steps = 192;
// Compute the supporting surface in the pier frame. The deck yields to
// the sea at its edges. The final traces sink as the quay is withdrawn.
function deck(x: number, z: number, time: number, radius: number) {
  const live = 1 - ease(sat((time - 1.324) / 0.442));
  const outside = Math.max(0, Math.abs(x) - 1.232 * live, Math.abs(z) - 0.833 * live);
  const over = 1 - ease(sat((outside - radius) / 0.13));
  return live * (0.062 + 0.184 * over);
}
function demolish(p: Piece, heading: number): Step[] {
  const rest = seated(p, heading);
  if (p.motion === 'slab')
    return Array.from({ length: steps + 1 }, (_, i) => ({
      ...rest,
      size: 1 - ease(sat(((i * breaking) / steps - 1.324) / 0.442)),
    }));
  if (p.motion === 'float') {
    // Roll down the wet launching rails before falling to the sea. The
    // first water contact slows the hull without making it a chunk of rubble.
    return Array.from({ length: steps + 1 }, (_, i) => {
      const dt = (i * breaking) / steps - p.release;
      if (dt <= 0) return rest;
      const coast = p.launch[2] * dt * (1 - 0.187 * dt);
      const slope = ease(sat((p.at[2] + coast - 1.191) / 0.38));
      const size = 1 - ease(sat((dt - 0.876) / 0.561));
      const heave = 0.022 * Math.sin(13 * dt) * Math.exp(-1.61 * dt);
      const position: Vec3 = [0, 0.397 - 0.327 * slope + 0.04 * size + heave, coast + p.at[2]];
      const angle: Vec3 = [
        13 * Math.sin(Math.PI * slope),
        heading + Math.sin(5 * dt) * 4 * slope,
        4 * Math.sin(10 * dt),
      ];
      return { point: yaw(position, heading), angle, size };
    });
  }
  const { points, center } = profile(p.model);
  // A hanging part is built about its pin, then tumbles about its own
  // center on release. Convert the animated center back to the FXIR pivot.
  const origin = add(rest.point, rotated(center, rest.angle));
  const u = yaw(p.launch, heading);
  const centerLocal = yaw(origin, -heading);
  let radius = 0;
  for (let i = 0; i < points.length; i += 3) {
    radius = Math.max(radius, Math.hypot(points[i]!, points[i + 1]!, points[i + 2]!));
  }
  const initialSurface = origin[1] - clearance(points, rest.angle);
  let y = origin[1],
    vy = u[1],
    travel = 0,
    impact = Infinity,
    previous = 0;
  return Array.from({ length: steps + 1 }, (_, k) => {
    const dt = (k * breaking) / steps - p.release;
    if (dt <= 0) return rest;
    const elapsed = dt - previous;
    previous = dt;
    const fadeStart = Math.min(1.071, impact + 0.024);
    const shrink = ease(sat((dt - fadeStart) / 0.423));
    const size = (1 - 0.319 * ease(sat((dt - 0.164) / 0.748))) * (1 - shrink);
    travel += elapsed * (Number.isFinite(impact) ? 0.233 * Math.max(0, 1 - (dt - impact) / 0.42) : 1);
    const angle = add(rest.angle, mul(p.angularVelocity, travel));
    const time = (k * breaking) / steps;
    const x = centerLocal[0] + p.launch[0] * travel,
      z = centerLocal[2] + p.launch[2] * travel;
    const surface = deck(x, z, time, radius * size);
    // At release heavy walls are bedded just inside the top plank.
    const floor = clearance(points, angle) * size + Math.min(surface + 0.006, initialSurface + 1.48 * dt);
    const g = 10.9;
    y += vy * elapsed - 0.5 * g * elapsed * elapsed;
    vy -= g * elapsed;
    if (y < floor) {
      y = floor;
      vy = Number.isFinite(impact) ? 0 : Math.max(0, -vy * 0.247);
      impact = Math.min(impact, dt);
    }
    const pos: Vec3 = [origin[0] + u[0] * travel, y, origin[2] + u[2] * travel];
    return { point: add(pos, mul(rotated(center, angle), -size)), angle, size };
  });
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
  // Keep the ends of both stationary intervals verbatim. A long chord
  // across a small first displacement otherwise moves a piece before
  // its release and breaks the build-to-break handoff.
  let firstMotion = 0,
    lastMotion = last;
  while (firstMotion < last && value(firstMotion + 1) === value(0)) firstMotion++;
  while (lastMotion > firstMotion && value(lastMotion - 1) === value(last)) lastMotion--;
  if (firstMotion > 0) result.push(key(firstMotion));
  split(firstMotion, lastMotion);
  if (lastMotion < last) result.push(key(last));
  return result;
}
const axes = [0, 1, 2] as const;
const material = (model: string, coat: Coat): Emitter['render'] => ({
  mode: 'mesh',
  mesh: { file: 'meshes/seafront_' + model + '.mesh.json' },
  texture: sprite('seafront_' + coat),
  blend: 'opaque',
  intensity: 1,
  cull: 'back',
});

function moving(p: Piece, heading: number, build: boolean): Emitter {
  const seconds = build ? assembly : breaking,
    duration = build ? 2.81 : 2.217;
  const points: Step[] = build
    ? Array.from({ length: steps + 1 }, (_, i) => construct(p, heading, (i * assembly) / steps))
    : demolish(p, heading);
  const offset = axes.map((a) =>
    curve(
      points.map((s) => s.point[a]),
      0.00038,
    ),
  ) as Path;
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

function cues(plan: Plan, build: boolean): Emitter[] {
  const [low, mid, high] = plan.colors,
    phase = build ? 'anticipation' : 'impact';
  const sources =
    plan.coat === 'cannery' && !build
      ? ([
          [-0.617, 2.235, -0.211],
          [0.617, 2.235, -0.211],
        ] as Vec3[])
      : ([
          [-0.778, 0.15, 0.65],
          [0.817, 0.15, 0.65],
        ] as Vec3[]);
  const steam = plan.coat === 'cannery' && !build;
  const mist = sources.map((origin, i) =>
    part({
      id: 'spray_' + i,
      phase,
      anchor: 'target',
      offsetOverPhase: at(yaw(origin, plan.heading)),
      lifetime: build ? [0.382, 0.68] : [0.539, 0.846],
      size: build ? [0.128, 0.243] : [0.19, 0.447],
      color: gradient(
        [0, high, 0.26],
        [0.16, steam ? '#fff4d7' : mid, 0.663],
        [0.66, low, 0.513],
        [1, low, 0],
      ),
      sizeOverLifetime: [
        [0, 0.25],
        [0.36, 1],
        [1, 1.51],
      ],
      rotation: [0, 360],
      bursts: build
        ? [
            { time: 0.326, count: 9 },
            { time: 0.78, count: 6 },
            { time: 1.134, count: 4 },
          ]
        : steam
          ? [
              { time: 0.094 + i * 0.052, count: 11 },
              { time: 0.23 + i * 0.038, count: 7 },
            ]
          : [
              { time: 0.212, count: 7 },
              { time: 0.661, count: 11 },
              { time: 0.906, count: 9 },
            ],
      shape: sphere(0.108),
      speed: [0.074, 0.347],
      velocity: [
        (i ? -1 : 1) * (steam ? 0.063 : build ? -0.102 : -0.36),
        steam ? 0.638 : build ? 0.394 : 0.634,
        steam ? 0.024 : 0.164,
      ],
      render: paint(sprite('seafront_foam'), 1, 1.039),
    }),
  );
  const arc = part({
    id: 'tide_ring',
    phase,
    anchor: 'target',
    offsetOverPhase: at([0, 0.063, 0]),
    size: 3.45,
    lifetime: 0.624,
    bursts: build
      ? [
          { time: 0.232, count: 1 },
          { time: 1.661, count: 1 },
        ]
      : [{ time: 0.221, count: 1 }],
    sizeOverLifetime: [
      [0, 0.24],
      [0.21, 0.7],
      [0.58, 0.893],
      [1, 1],
    ],
    color: gradient([0, high, 0.61], [0.42, mid, 0.84], [0.76, low, 0.37], [1, low, 0]),
    render: flat(sprite('seafront_ripple'), -1, 1.32),
  });
  const spot = yaw(plan.accent, plan.heading);
  const flash = part({
    id: build ? 'seal' : 'crack',
    phase,
    anchor: 'target',
    time: build ? 1.964 : 0.104,
    offsetOverPhase: at(build ? spot : yaw([0, 0.946, 0.621], plan.heading)),
    size: build ? 0.792 : 1.883,
    lifetime: build ? 0.61 : 0.471,
    color: gradient([0, high, 0.54], [0.146, high, 0.99], [0.63, mid, 0.74], [1, low, 0]),
    sizeOverLifetime: [
      [0, 0.034],
      [0.238, 1],
      [0.43, 0.672],
      [0.69, 0.383],
      [1, 0],
    ],
    render: glow(1.42, 2, sprite(build ? 'seafront_glint' : 'seafront_haze')),
  });
  const flecks = part({
    id: 'flecks',
    phase,
    anchor: 'target',
    offsetOverPhase: at(yaw([0, build ? 0.556 : 1.087, 0.581], plan.heading)),
    lifetime: [0.322, 0.757],
    size: build ? [0.037, 0.117] : [0.058, 0.154],
    rotation: [0, 360],
    shape: sphere(0.423),
    speed: build ? [0.28, 0.583] : [0.483, 1.307],
    velocity: [0, build ? 1.66 : 1.173, 0],
    gravity: build ? 0.783 : 3.284,
    sizeOverLifetime: [
      [0, 0.214],
      [0.23, 1],
      [0.79, 0.68],
      [1, 0],
    ],
    color: fade(high, mid, 0.963),
    bursts: build
      ? [
          { time: 0.477, count: 13 },
          { time: 0.894, count: 21 },
          { time: 1.364, count: 17 },
          { time: 1.769, count: 11 },
        ]
      : [
          { time: 0.138, count: 31 },
          { time: 0.431, count: 19 },
          { time: 0.88, count: 11 },
        ],
    render: paint(sprite(build ? 'seafront_glint' : 'seafront_spark'), 3, 1.256),
  });
  const result = [...mist, arc, flash, flecks];
  if (!build)
    result.push(
      part({
        id: 'fragments',
        phase,
        anchor: 'target',
        offsetOverPhase: at(yaw([0, 1.07, 0.123], plan.heading)),
        lifetime: [0.694, 1.241],
        size: [0.28, 0.78],
        color: solid('#ffffff'),
        collision: bounce,
        bursts: [
          { time: 0.212, count: 19 },
          { time: 0.473, count: 12 },
        ],
        shape: sphere(0.318),
        speed: [0.631, 1.183],
        rotation3d: [
          [0, 360],
          [0, 360],
          [0, 360],
        ],
        velocity: [0, 1.174, 0],
        gravity: 6.674,
        sizeOverLifetime: [
          [0, 0.438],
          [0.17, 1],
          [0.681, 0.841],
          [1, 0],
        ],
        render: material(plan.chip, plan.coat),
      }),
    );
  return result;
}
export function seafront(plan: Plan, build: boolean): Fxir {
  const role = build ? 'spawn' : 'explosion',
    duration = build ? 2.786 : 2.19;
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
      ? phases(['anticipation', assembly], ['impact', 2.525], ['dissipation', duration])
      : phases(['impact', breaking], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: plan.element,
    elements: colors(plan.element),
    emitters: [...plan.pieces.map((p) => moving(p, plan.heading, build)), ...cues(plan, build)],
    lights: [
      {
        id: 'signal',
        phase: build ? 'anticipation' : 'impact',
        anchor: 'target',
        color: plan.colors[1],
        range: 2.087,
        intensity: build
          ? [
              [0, 0],
              [0.32, 1.041],
              [0.651, 0.119],
              [0.836, 1.41],
              [1, 0],
            ]
          : [
              [0, 0],
              [0.116, 5.531],
              [0.241, 1.43],
              [0.536, 0],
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
  angularVelocity: Vec3,
  motion: Motion = 'raise',
  release = 0.176,
  spin = 0,
  id = model,
): Piece {
  return { model, coat, at, delay, approach, launch, angularVelocity, motion, release, spin, id };
}
const quay = () => piece('quay', 'pier', [0, 0, 0], 0, [0, 0, 0], [0, 0, 0], [0, 0, 0], 'slab');
const pair = (part: (s: number, label: string) => Piece) => [-1, 1].map((s) => part(s, s < 0 ? 'l' : 'r'));

// Positions use the quay center as origin. Construction travel, launch
// velocity in units/s and angular velocity in degrees/s are independent.
export const opera: Plan = {
  rise: 'raise_shell_opera',
  fall: 'shell_opera_fall',
  coat: 'opera',
  element: 'holy',
  seed: 13401,
  heading: -14,
  colors: ['#da6579', '#ffaf90', '#fffad7'],
  chip: 'tile',
  accent: [0, 1.634, 0.731],
  pieces: [
    quay(),
    piece(
      'opera_house',
      'opera',
      [0, 0.571, -0.013],
      0.152,
      [0, 0.62, -0.24],
      [-0.189, 0.56, -0.2],
      [36, 44, -13],
      'slide',
      0.389,
    ),
    piece(
      'opera_arch',
      'opera',
      [0, 1.185, 0.547],
      0.484,
      [0.22, 0.74, 0.113],
      [0.244, 1.093, 0.577],
      [74, -55, -29],
      'raise',
      0.274,
    ),
    ...Array.from({ length: 7 }, (_, i) => {
      const k = i - 3;
      return piece(
        'opera_rib',
        'opera',
        [0, 1.087, -0.187],
        0.595 + Math.abs(k) * 0.079,
        [0, 0, 0],
        [-0.471 * k, 1.052 - 0.177 * Math.abs(k), -0.278 + Math.sin(i * 1.8) * 0.541],
        [i % 2 === 0 ? 96 : -74, 44 * k, -37 * k],
        'panel',
        0.233 - 0.027 * Math.abs(k),
        18 * k,
        'shell_' + i,
      );
    }),
    piece(
      'opera_lyre',
      'opera',
      [0, 1.492, 0.824],
      1.41,
      [0, 0.21, 0.138],
      [0.296, -0.281, 0.414],
      [-67, 99, -24],
      'hang',
      0.126,
    ),
  ],
};
export const cannery: Plan = {
  rise: 'raise_crab_cannery',
  fall: 'crab_cannery_burst',
  coat: 'cannery',
  element: 'fire',
  seed: 13402,
  heading: 16,
  colors: ['#bc6a4a', '#ffaf32', '#fff7ca'],
  chip: 'tile',
  accent: [-0.224, 1.489, 0.877],
  pieces: [
    quay(),
    piece(
      'cannery_floor',
      'cannery',
      [0, 0.622, -0.009],
      0.156,
      [-0.527, 0.643, -0.131],
      [0.263, 0.51, -0.024],
      [-49, 31, 12],
      'seal',
      0.313,
    ),
    piece(
      'cannery_roof',
      'cannery',
      [0, 1.119, -0.009],
      0.416,
      [0.528, 0.674, 0.019],
      [-0.364, 1.947, -0.663],
      [-84, 126, 21],
      'slide',
      0.192,
    ),
    ...pair((s, k) =>
      piece(
        'stack',
        'cannery',
        [s * 0.617, 1.377, -0.22],
        0.704 + 0.122 * s,
        [s * 0.193, 0.448, 0],
        [s * 0.914, 1.147, -0.179],
        [s * 31, 28, -s * 122],
        'raise',
        0.169 + s * 0.029,
        0,
        'stack_' + k,
      ),
    ),
    piece(
      'tin',
      'cannery',
      [0, 1.536, -0.211],
      0.999,
      [0, 0.813, -0.074],
      [0.184, 2.771, -0.261],
      [117, 129, -35],
      'seal',
      0.119,
    ),
    piece(
      'crab',
      'cannery',
      [0, 1.458, 0.601],
      1.17,
      [0, -0.191, 0.224],
      [-0.374, 2.371, 0.637],
      [-62, 113, 223],
      'hinge',
      0.162,
    ),
    ...pair((s, k) =>
      piece(
        'claw_' + k,
        'cannery',
        [s * 0.356, 1.531, 0.677],
        1.406,
        [0, 0, 0],
        [s * 1.382, 1.829, 0.133],
        [68, s * 66, -s * 164],
        'lever',
        0.127 + s * 0.013,
      ),
    ),
  ],
};
export const dock: Plan = {
  rise: 'raise_whale_dock',
  fall: 'whale_dock_breach',
  coat: 'dock',
  element: 'water',
  seed: 13403,
  heading: -19,
  colors: ['#308ada', '#74e7e9', '#f0feff'],
  chip: 'board',
  accent: [-0.562, 1.342, 0.773],
  pieces: [
    quay(),
    piece(
      'dock_slip',
      'dock',
      [0, 0.318, -0.041],
      0.116,
      [0, 0.459, -0.268],
      [0, 0.631, -0.31],
      [57, -42, 13],
      'slide',
      0.429,
    ),
    ...pair((s, k) =>
      piece(
        'dock_' + k,
        'dock',
        [s * 0.712, 0.788, -0.07],
        0.338 + 0.097 * s,
        [s * 0.457, 0.312, 0],
        [s * 1.152, 1.002, -0.096],
        [22, 41 * s, -106 * s],
        'raise',
        0.179 + 0.044 * s,
      ),
    ),
    piece(
      'dock_back',
      'dock',
      [0, 0.83, -0.62],
      0.406,
      [0, 0.912, -0.377],
      [-0.211, 0.451, -1.207],
      [-95, -29, 21],
      'slide',
      0.237,
    ),
    piece(
      'dock_roof',
      'dock',
      [0, 1.281, -0.042],
      0.761,
      [0, 0.813, -0.117],
      [-0.22, 1.684, -0.561],
      [-61, 56, 39],
      'seal',
      0.176,
    ),
    ...pair((s, k) =>
      piece(
        'fin_' + k,
        'dock',
        [s * 0.888, 1.131, 0.101],
        1.192,
        [0, 0, 0],
        [s * 1.007, 1.831, 0.52],
        [67, -102 * s, -178 * s],
        'flipper',
        0.205 + s * 0.013,
        s * 4,
      ),
    ),
    piece(
      'dock_flukes',
      'dock',
      [0, 1.67, -0.357],
      1.071,
      [-0.081, -0.191, 0],
      [0.662, 1.291, -0.924],
      [-113, 83, -92],
      'hinge',
      0.137,
      -8,
    ),
    piece(
      'dinghy',
      'dock',
      [0, 0.437, 0.501],
      1.382,
      [0, 0, -0.746],
      [0.012, 0.138, 1.296],
      [37, -22, 11],
      'float',
      0.107,
    ),
  ],
};
export const clock: Plan = {
  rise: 'raise_tide_clock',
  fall: 'tide_clock_shatter',
  coat: 'clock',
  element: 'arcane',
  seed: 13404,
  heading: 13,
  colors: ['#8274d8', '#e59afd', '#e6fffb'],
  chip: 'tile',
  accent: [-0.051, 1.568, 0.894],
  pieces: [
    quay(),
    piece(
      'clock_socket',
      'clock',
      [0, 0.455, -0.035],
      0.104,
      [0, 0.589, -0.172],
      [-0.361, 0.524, -0.114],
      [32, 76, 44],
      'raise',
      0.456,
    ),
    piece(
      'clock_body',
      'clock',
      [0, 1.207, -0.035],
      0.343,
      [0, 0.621, -0.323],
      [0.942, 0.684, -0.025],
      [-41, 76, -83],
      'seal',
      0.273,
    ),
    ...pair((s, k) =>
      piece(
        'curl_' + k,
        'clock',
        [s * 0.535, 0.6, 0.412],
        0.751 + s * 0.131,
        [s * 0.203, 0.27, 0.231],
        [s * 0.953, 1.038, 0.564],
        [-44, 89 * s, -179 * s],
        'raise',
        0.341 + s * 0.063,
      ),
    ),
    piece(
      'clock_bezel',
      'clock',
      [0, 1.318, 0.513],
      0.763,
      [0, 0, 0.524],
      [-0.978, 1.241, 0.531],
      [76, 43, 154],
      'hinge',
      0.187,
    ),
    piece(
      'clock_dome',
      'clock',
      [0, 1.897, -0.035],
      1.046,
      [0, 0.386, 0],
      [-0.387, 1.873, -0.177],
      [71, 29, 124],
      'seal',
      0.155,
    ),
    piece(
      'clock_crown',
      'clock',
      [0, 2.411, -0.035],
      1.363,
      [0, 0.232, 0],
      [0.834, 0.751, -0.467],
      [76, 58, -89],
      'raise',
      0.119,
    ),
    piece(
      'moon_hand',
      'clock',
      [0, 1.318, 0.737],
      1.244,
      [0, 0, 0.118],
      [0.638, 1.737, 0.769],
      [-35, 48, 422],
      'hand',
      0.111,
      17,
    ),
  ],
};
