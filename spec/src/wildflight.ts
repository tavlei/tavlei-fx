// A single pose is sampled for every part at the same instant. Hinge
// positions follow the parent, even while a wing opens or the body banks.
import { defineEffect } from './dsl';
import type { Curve, Emitter, Fxir, Vec3 } from './fxir';
import {
  colors,
  drift,
  fade,
  flat,
  glow,
  gradient,
  paint,
  part,
  phases,
  solid,
  sphere,
  sprite,
  stable,
  tau,
} from './layers';

type Animal = 'swallow' | 'crane' | 'bat' | 'monarch';
type Path = [Curve, Curve, Curve];
type Track = { position: Vec3; rotation: Vec3; size: number };
type Lane = {
  start: Vec3;
  end: Vec3;
  heading: number;
  bank: number;
  scale: number;
  delay: number;
  rhythm: number;
};
type Design = {
  id: string;
  element: string;
  seconds: number;
  seed: number;
  shoulder: Vec3;
  wrist: Vec3;
  lanes: Lane[];
};

const lane = (
  start: Vec3,
  end: Vec3,
  heading: number,
  bank: number,
  scale: number,
  delay: number,
  rhythm: number,
): Lane => ({ start, end, heading, bank, scale, delay, rhythm });
const designs: Record<Animal, Design> = {
  swallow: {
    id: 'swallow_flush',
    element: 'wind',
    seconds: 2.14,
    seed: 12801,
    shoulder: [0.059, 0.022, 0.049],
    wrist: [0.296, 0, 0.008],
    lanes: [
      lane([-0.04, 0.195, -0.749], [0.253, 2.531, -0.156], 24, -19, 0.986, 0, 3.36),
      lane([-0.585, 0.181, -0.082], [-1.296, 1.79, 0.334], -58, 17, 0.884, 0.138, 3.08),
      lane([0.526, 0.174, 0.363], [1.069, 1.493, 0.748], 49, -25, 0.885, 0.316, 3.63),
    ],
  },
  crane: {
    id: 'crane_pair',
    element: 'wind',
    seconds: 2.71,
    seed: 12802,
    shoulder: [0.079, 0.038, 0.024],
    wrist: [0.418, 0.006, 0.011],
    lanes: [
      lane([-0.517, 0.277, -0.643], [-0.981, 2.282, -0.126], -43, 15, 0.817, 0, 1.56),
      lane([0.394, 0.289, 0.371], [0.903, 1.701, 0.607], 48, -17, 0.782, 0.295, 1.39),
    ],
  },
  bat: {
    id: 'roost_bats',
    element: 'dark',
    seconds: 1.96,
    seed: 12803,
    shoulder: [0.066, 0.021, 0.039],
    wrist: [0.229, 0, 0.023],
    lanes: [
      lane([-0.138, 1.71, -0.513], [-0.598, 2.371, 0.016], -21, -26, 0.778, 0.017, 4.25),
      lane([0.079, 1.489, 0.084], [0.602, 2.06, 0.36], 24, 34, 0.751, 0.128, 4.74),
      lane([-0.552, 1.315, 0.078], [-1.438, 1.318, 0.469], -58, 28, 0.716, 0.256, 4.16),
      lane([0.51, 1.71, -0.254], [1.32, 1.153, 0.561], 52, -36, 0.754, 0.369, 4.63),
    ],
  },
  monarch: {
    id: 'meadow_wake',
    element: 'nature',
    seconds: 2.54,
    seed: 12804,
    shoulder: [0.028, 0.013, 0.044],
    wrist: [0.032, -0.002, -0.074],
    lanes: [
      lane([-0.295, 0.159, -0.572], [-0.532, 2.38, 0.283], -28, -30, 0.821, 0, 3.4),
      lane([0.628, 0.194, -0.49], [1.17, 2.058, 0.062], 36, -31, 0.771, 0.254, 3.1),
      lane([-0.618, 0.204, 0.576], [-1.123, 1.309, 0.794], -37, 34, 0.694, 0.35, 3.76),
      lane([0.186, 0.244, 0.694], [0.267, 1.565, 0.983], 18, 18, 0.946, 0.542, 2.95),
    ],
  },
};
const rad = Math.PI / 180;
const ease = (u: number) => {
  const x = Math.min(1, Math.max(0, u));
  return x * x * (3 - 2 * x);
};
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (v: Vec3, s: number): Vec3 => [v[0] * s, v[1] * s, v[2] * s];
function rotate([x, y, z]: Vec3, heading: number, pitch: number, roll: number): Vec3 {
  const h = rad * heading,
    p = rad * pitch,
    r = rad * roll;
  const a = x * Math.cos(r) - y * Math.sin(r),
    b = y * Math.cos(r) + x * Math.sin(r);
  const c = z * Math.cos(p) + b * Math.sin(p),
    d = b * Math.cos(p) - z * Math.sin(p);
  return [a * Math.cos(h) + c * Math.sin(h), d, c * Math.cos(h) - a * Math.sin(h)];
}

// The natural joint order is yaw, pitch, then local roll. FXIR uses XYZ.
// All headings stay inside ±90 degrees to avoid an Euler discontinuity.
function angles(heading: number, pitch: number, roll: number): Vec3 {
  const h = rad * heading,
    p = rad * pitch;
  return [
    Math.atan2(Math.sin(p), Math.cos(h) * Math.cos(p)) / rad,
    Math.asin(Math.sin(h) * Math.cos(p)) / rad,
    roll + Math.atan2(-Math.sin(h) * Math.sin(p), Math.cos(h)) / rad,
  ];
}

function frame(kind: Animal, lan: Lane, t: number, i: number): Record<string, Track> {
  const plan = designs[kind],
    bat = kind === 'bat',
    crane = kind === 'crane',
    monarch = kind === 'monarch';
  const elapsed = Math.max(0, t - lan.delay);
  const u = elapsed / (plan.seconds - lan.delay);
  const lift = ease((elapsed - 0.042) / 0.206);
  const approach = 0.47 * u + 0.53 * ease(u);
  const phase = tau * (lan.rhythm * elapsed + (crane ? 0.08 : 0.143) * Math.sin(Math.PI * u));
  const beat = Math.cos(phase),
    sway = Math.sin(tau * (1.38 * u + 0.23 * i));
  const glide = kind === 'swallow' ? ease((u - 0.43) / 0.22) * (1 - ease((u - 0.734) / 0.181)) : 0;
  const amplitude = (1 - 0.89 * glide) * lift;
  const effort = Math.sin(Math.PI * u);
  const turn = monarch ? sway * 22 * effort : Math.sin(tau * u + 0.36 * i) * effort * (bat ? 16 : 11);
  const heading = lan.heading * (0.665 + 0.335 * ease(1.6 * u)) + turn;
  const pitch =
    (bat ? 37 * (1 - ease(u / 0.395)) : -7) -
    lift * (bat ? 19 : crane ? 4 : 13) +
    amplitude * (crane ? 2.55 : 4.2) * Math.sin(phase - 0.69) +
    (bat ? 13 : crane ? 11 : monarch ? 22 : 24) * ease((u - 0.094) / 0.463);
  const roll = lan.bank * effort + turn * 0.547 + (monarch ? 6 : 2) * lift * Math.sin(phase * 0.5);
  const size = lan.scale * ease(elapsed / 0.169) * (1 - ease((u - 0.821) / 0.179));
  const position = add(scale(lan.start, 1 - approach), scale(lan.end, approach));
  const leap = crane ? 0.118 : 0.21;
  position[0] += effort * sway * (monarch ? 0.171 : bat ? 0.132 : 0.057);
  position[1] +=
    lift *
    ((bat ? -1.012 * Math.exp(-(((u - 0.321) / 0.236) ** 2)) : leap * effort) -
      (crane ? 0.066 : 0.043) * beat * amplitude +
      (monarch ? 0.098 * sway : 0));
  position[2] += lift * effort * (bat ? 0.216 : 0.089);
  const pose: Record<string, Track> = { body: { position, rotation: angles(heading, pitch, roll), size } };
  for (const sign of [-1, 1]) {
    const [sx, sy, sz] = plan.shoulder,
      [wx, wy, wz] = plan.wrist;
    const side = sign === 1 ? 'right_' : 'left_';
    const inner =
      (1 - lift) * 61 +
      lift * (monarch ? 43 : bat ? 18 : 13) +
      amplitude * (monarch ? 34 : crane ? 35 : bat ? 46 : 41) * beat;
    // The outer primaries lag on the upstroke, then catch the downstroke.
    const outer =
      (1 - lift) * (monarch ? 59 : 84) +
      lift * (monarch ? 37 : bat ? 3 : 5) +
      amplitude * (monarch ? 39 : crane ? 49 : bat ? 63 : 58) * Math.cos(phase - (monarch ? 0.46 : 0.75));
    const origin = (p: Vec3, bank: number) => scale(rotate(p, heading, pitch, bank), size);
    const shoulder = add(position, origin([sign * sx, sy, sz], roll));
    const wrist = monarch
      ? add(position, origin([sign * wx, wy, wz], roll))
      : add(shoulder, origin([sign * wx, wy, wz], roll + sign * inner));
    pose[side + (monarch ? 'fore' : 'arm')] = {
      position: shoulder,
      rotation: angles(heading, pitch, roll + sign * inner),
      size,
    };
    pose[side + (monarch ? 'hind' : 'hand')] = {
      position: wrist,
      rotation: angles(heading, pitch, roll + sign * outer),
      size,
    };
  }
  return pose;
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
function animals(kind: Animal, lan: Lane, i: number): Emitter[] {
  const seconds = designs[kind].seconds;
  const frames = Array.from({ length: 241 }, (_, k) => frame(kind, lan, (k * seconds) / 240, i));
  const axesOf = (key: string, channel: 'position' | 'rotation', error: number) =>
    axes.map((a) =>
      curve(
        frames.map((f) => f[key]![channel][a]),
        error,
      ),
    ) as Path;
  const life = stable(seconds + 0.063);
  const sizes = curve(
    frames.map((f) => f.body!.size),
    0.0004,
  ).map(([t, v]) => [stable((t * seconds) / life), v]) as Curve;
  return Object.keys(frames[0]!).map((key) => {
    const name = 'flight_' + kind + (key === 'body' ? '' : '_' + key);
    return part({
      id: 'flier_' + i + '_' + key,
      phase: 'impact',
      space: 'local',
      maxParticles: 1,
      lifetime: life,
      size: 1,
      sizeOverLifetime: sizes,
      color: solid('#ffffff'),
      offsetOverPhase: axesOf(key, 'position', 0.0012),
      rotation3dOverPhase: axesOf(key, 'rotation', 0.12),
      render: {
        mode: 'mesh',
        mesh: { file: 'meshes/' + name + '.mesh.json' },
        texture: sprite('flight_' + kind),
        blend: 'opaque',
        intensity: 1,
        cull: 'back',
      },
    });
  });
}
const fixed = ([x, y, z]: Vec3): Path => [[[0, x]], [[0, y]], [[0, z]]];
function trace(kind: Animal, lan: Lane, i: number): Emitter[] {
  const [x, , z] = lan.start;
  const water = kind === 'crane',
    bat = kind === 'bat',
    meadow = kind === 'monarch';
  const trace: Emitter[] = [];
  if (!bat) {
    trace.push(
      part({
        id: 'shadow_' + i,
        phase: 'impact',
        time: lan.delay,
        space: 'local',
        maxParticles: 1,
        size: lan.scale * 1.24,
        lifetime: water ? 1.1 : 0.881,
        offsetOverPhase: fixed([x, 0.008, z]),
        color: gradient([0, '#171939', 0], [0.18, '#171939', 0.68], [1, '#171939', 0]),
        render: flat(sprite('flight_shadow'), -2),
      }),
    );
  }
  if (water) {
    trace.push(
      part({
        id: 'ripple_' + i,
        phase: 'impact',
        time: stable(lan.delay + 0.125),
        space: 'local',
        maxParticles: 1,
        size: 1.52,
        lifetime: 1.29,
        offsetOverPhase: fixed([x, 0.012, z - 0.311]),
        sizeOverLifetime: [
          [0, 0.057],
          [0.32, 0.698],
          [0.64, 0.917],
          [1, 1],
        ],
        color: fade('#4fc0d1', '#256693', 0.91),
        render: flat(sprite('flight_ripples')),
      }),
    );
  }
  if (!meadow && !bat) {
    trace.push(
      part({
        id: 'plume_' + i,
        phase: 'impact',
        time: stable(lan.delay + 0.302),
        count: 2,
        offsetOverPhase: fixed([x, 0.502, z - 0.18]),
        shape: sphere(0.106),
        size: [0.153, 0.286],
        lifetime: [0.71, 0.98],
        speed: [0.22, 0.51],
        gravity: -0.96,
        velocity: [i % 2 ? 0.175 : -0.175, 0.246, 0.077],
        rotation: [-127, 127],
        noise: drift(0.145),
        color: fade(water ? '#fff6ec' : '#93daf7', water ? '#abc5cd' : '#5474c4', 0.91),
        render: paint(sprite('flight_plume')),
      }),
    );
  }
  if (water || meadow || bat) {
    const point: Vec3 = [x, bat ? 1.493 : 0.147, z];
    trace.push(
      part({
        id: 'specks_' + i,
        phase: 'impact',
        time: stable(lan.delay + 0.104),
        count: water ? 12 : meadow ? 9 : 5,
        offsetOverPhase: fixed(point),
        shape: sphere(0.17),
        speed: [0.09, water ? 0.86 : 0.46],
        velocity: [0, water ? 0.872 : bat ? -0.373 : 0.488, 0],
        gravity: water ? -3.85 : bat ? -0.62 : -0.244,
        size: water ? [0.023, 0.072] : [0.036, 0.112],
        lifetime: water ? [0.34, 0.64] : [0.682, 1.27],
        sizeOverLifetime: [
          [0, 0.018],
          [0.221, 1],
          [0.798, 0.612],
          [1, 0.016],
        ],
        color: fade(
          water ? '#e8fbff' : bat ? '#ca7de3' : '#ffe799',
          water ? '#94c7fe' : bat ? '#6135ab' : '#ff8c26',
          0.89,
        ),
        render: water ? paint('soft_circle') : glow(1.38, 2, sprite('flight_pollen')),
      }),
    );
  }
  return trace;
}

export function flight(kind: Animal): Fxir {
  const plan = designs[kind];
  const duration = stable(plan.seconds + 0.062);
  return defineEffect({
    id: 'spawn/' + plan.id,
    style: 'toon',
    seed: plan.seed,
    duration,
    rigView: 'elevated',
    taxonomy: {
      role: 'spawn',
      attach: ['unit', 'point'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'pc',
    },
    phases: phases(['impact', plan.seconds], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: plan.element,
    elements: colors(plan.element),
    emitters: plan.lanes.flatMap((lan, i) => [...animals(kind, lan, i), ...trace(kind, lan, i)]),
  });
}
