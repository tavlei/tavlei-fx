// One tree at "from". The horizontal vector toward "to" sets the direction
// of fall. The rigid pieces are also suitable for a reusable animation clip.
import { defineEffect } from './dsl';
import type { Emitter, Fxir, Vec3 } from './fxir';
import {
  colors,
  drift,
  fade,
  gradient,
  solid,
  part,
  paint,
  flat,
  sprite,
  sphere,
  stable,
  phases,
} from './layers';
type Tree = 'apple' | 'spruce' | 'birch' | 'cherry';
type Design = {
  seed: number;
  fork: [number, number];
  supports: [number, number][];
  first: number;
  rest: number;
  touch: number;
  land: number;
  near: number;
  far: number;
  tones: [string, string];
};
const rad = Math.PI / 180,
  cut = 0.254,
  edge = 0.12,
  clearance = 0.0007;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const pivot: Vec3 = [edge, cut, 0];
const zero: Vec3 = [0, 0, 0];
const seconds = 2.5,
  lifetime = 2.624,
  duration = 2.64;
// First and rest are ground limits in degrees. The active vertices on
// the lower convex hull are sufficient to solve the contact constraint.
// The mesh test checks every vertex against the floor between keyframes.
const designs: Record<Tree, Design> = {
  apple: {
    seed: 13001,
    fork: [-0.097, 0.56],
    supports: [
      [0.779861, 1.109579],
      [0.559373, 0.724183],
    ],
    first: 65.663,
    rest: 76.366,
    touch: 1.087,
    land: 1.223,
    near: 1.452,
    far: 2.114,
    tones: ['#d0eb62', '#51843c'],
  },
  spruce: {
    seed: 13002,
    fork: [-0.099, 0.42],
    supports: [[0.661858, 0.418]],
    first: 51.1543,
    rest: 72.1257,
    touch: 0.982,
    land: 1.209,
    near: 0.861,
    far: 1.161,
    tones: ['#e8ffff', '#83b4dd'],
  },
  birch: {
    seed: 13003,
    fork: [-0.096, 0.571],
    supports: [[0.728971, 0.703674]],
    first: 58.466,
    rest: 71.41136,
    touch: 1.142,
    land: 1.322,
    near: 1.101,
    far: 1.415,
    tones: ['#fff58a', '#f28a1e'],
  },
  cherry: {
    seed: 13004,
    fork: [-0.095, 0.568],
    supports: [[1.163218, 0.857105]],
    first: 46.4808,
    rest: 64.0287,
    touch: 0.941,
    land: 1.177,
    near: 1.543,
    far: 1.755,
    tones: ['#fff2dc', '#ff79ac'],
  },
};
function sweep(d: Design, t: number) {
  // A short kick, acceleration under gravity, then a loss of angular
  // velocity as the limb flexes. Two progressively smaller rebounds.
  if (t < 0.176) {
    if (t < 0.064) return 0;
    const u = (t - 0.064) / 0.112;
    return 1.08 * Math.sin(Math.PI * u) + 0.46 * u;
  }
  if (t < d.touch) {
    const u = (t - 0.176) / (d.touch - 0.176);
    return 0.46 + (d.first - 0.46) * (0.181 * u + 0.819 * u ** 2.815);
  }
  const travel = d.rest - d.first;
  if (t < d.land) {
    const u = (t - d.touch) / (d.land - d.touch);
    return d.first + travel * u * (1.283 - 0.283 * u);
  }
  const arc = (s: number) => 4 * clamp(s) * (1 - clamp(s));
  return d.rest - travel * (0.214 * arc((t - d.land) / 0.238) + 0.054 * arc((t - d.land - 0.238) / 0.114));
}
function tilt([x, y, z]: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle * rad),
    s = Math.sin(angle * rad);
  return [x * c + y * s, y * c - x * s, z];
}
const add = (p: Vec3, q: Vec3): Vec3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
type Pose = { at: Vec3; rot: Vec3 };
function crown(d: Design, t: number): Pose {
  return { at: pivot, rot: [0, 0, -sweep(d, t)] };
}
function bough(d: Design, t: number): Pose {
  const trunk = sweep(d, t);
  if (trunk <= d.first) return crown(d, t);
  const [x, y] = d.fork;
  const joint = add(pivot, tilt([x, y, 0], trunk));
  const roll = Math.min(
    trunk,
    ...d.supports.map(([a, b]) => {
      const dx = a - x,
        dy = b - y;
      // A point at (dx,dy) relative to the fork has height
      // joint.y + dy cos(roll) - dx sin(roll) after the turn.
      return (Math.atan2(dy, dx) + Math.asin((joint[1] - clearance) / Math.hypot(dx, dy))) / rad;
    }),
  );
  return { at: add(joint, tilt([-x, -y, 0], roll)), rot: [0, 0, -roll] };
}
function apple(d: Design, start: Vec3, index: number, t: number): Pose {
  // Fruit follows its attachment until the shock travels up the trunk.
  const release = d.touch + 0.029 + index * 0.044;
  const angle = sweep(d, Math.min(t, release));
  const p = add(pivot, tilt(start, angle));
  if (t <= release) return { at: p, rot: [0, 0, -angle] };
  const dt = t - release,
    g = 10.6,
    radius = 0.113;
  const up = 0.478 + 0.198 * index;
  const hit = (up + Math.sqrt(up * up + 2 * g * (p[1] - radius))) / g;
  const after = Math.max(0, dt - hit),
    v = 0.377 * (g * hit - up);
  const airtime = (2 * v) / g,
    hop = Math.min(after, airtime);
  const rise = after > 0 ? radius + hop * (v - 0.5 * g * hop) : p[1] + dt * (up - 0.5 * g * dt);
  const roll = clamp((after - airtime) / 0.372);
  const travel = Math.min(hit, dt) + hop * 0.72 + 0.164 * roll * (2 - roll);
  const x = (index === 1 ? -0.832 : 1.036 + index * 0.257) * travel,
    z = (index === 2 ? -1 : 1) * travel * (0.812 + 0.176 * index);
  // The stem and leaf stand outside the fruit's collision sphere. Lift
  // the core as either rolls under it, using the same XYZ order as FXIR.
  const pitch = z / radius,
    spin = -angle * rad - x / radius;
  const bottom = (u: number, v: number, w: number) =>
    w * Math.sin(pitch) - (u * Math.sin(spin) + v * Math.cos(spin)) * Math.cos(pitch);
  const support = Math.max(radius, bottom(-0.029, 0.143, 0) + 0.012, bottom(0.106, 0.146, 0.037) + 0.003);
  return { at: [p[0] + x, Math.max(rise, support), p[2] + z], rot: [pitch / rad, 0, spin / rad] };
}
type Path = NonNullable<Emitter['offsetOverPhase']>;
type Curve = Path[0];
const at = ([x, y, z]: Vec3): Path => [[[0, stable(x)]], [[0, stable(y)]], [[0, stable(z)]]];
const shared = { phase: 'impact', anchor: 'source', aim: true, space: 'local' } as const;
// Keep contact instants even when a time lies between regular samples.
// Collapse constant spans so the static stump needs just one key per axis.
function motion(d: Design, pose: (time: number) => Pose) {
  const times = Array.from(
    new Set(
      [
        0.064,
        0.176,
        d.touch,
        d.land,
        d.land + 0.238,
        d.land + 0.352,
        ...Array.from({ length: 151 }, (_, i) => i / 60),
      ].map(stable),
    ),
  ).sort((a, b) => a - b);
  const points = times.map((t) => pose(t));
  function path(kind: keyof Pose) {
    return ([0, 1, 2] as const).map((axis) => {
      const out: Curve = [];
      for (const [i, p] of points.entries()) {
        const key: Curve[number] = [stable(times[i]! / seconds), stable(p[kind][axis])];
        if (out.length >= 2 && key[1] === out.at(-1)![1] && key[1] === out.at(-2)![1]) out.pop();
        out.push(key);
      }
      return out.length === 2 && out[0]![1] === out[1]![1] ? [out[0]!] : out;
    }) as Path;
  }
  return { offsetOverPhase: path('at'), rotation3dOverPhase: path('rot') };
}
function piece(name: Tree, d: Design, id: string, model: string, pose: (time: number) => Pose) {
  return part({
    ...shared,
    id: 'part_' + id,
    lifetime,
    size: 1,
    maxParticles: 1,
    color: solid('#ffffff'),
    ...motion(d, pose),
    render: {
      mode: 'mesh',
      mesh: { file: 'meshes/wood_' + model + '.mesh.json' },
      texture: sprite('wood_' + name),
      blend: 'opaque',
      intensity: 1,
      cull: 'back',
    },
  });
}
function shadows(d: Design) {
  return [0, 0.46, 1].map((factor, i) => {
    const travel = d.far * factor;
    const time = i === 0 ? 0 : d.touch - 0.56;
    return part({
      ...shared,
      id: 'shade_' + i,
      time,
      lifetime: stable(lifetime - time),
      maxParticles: 1,
      offsetOverPhase: at([travel, 0.004, 0]),
      color:
        i === 0
          ? solid('#1c132d', 0.61)
          : gradient([0, '#211633', 0], [0.31, '#211633', 0.49], [1, '#211633', 0.54]),
      size: i === 0 ? 0.967 : i === 1 ? 1.386 : 2.16,
      render: flat(sprite('wood_cloud')),
    });
  });
}
function debris(name: Tree, d: Design): Emitter[] {
  const snow = name === 'spruce',
    cherry = name === 'cherry';
  const chips = [-1, 1].map((side, i) =>
    part({
      ...shared,
      id: 'chips_' + i,
      count: 9,
      time: 0.072,
      lifetime: [0.255, 0.397],
      offsetOverPhase: at([-0.102, cut, 0.051 * side]),
      shape: sphere(0.052),
      size: [0.054, 0.151],
      speed: [0.116, 0.687],
      rotation: [-124, 124],
      velocity: [-1.04, 1.358, side * 0.94],
      gravity: 10.6,
      color: fade('#ffe8a5', '#bc6c41'),
      render: paint(sprite('wood_shaving'), 1),
    }),
  );
  const puffs = [d.near, d.far].map((x, i) =>
    part({
      ...shared,
      id: 'contact_' + i,
      time: i === 0 ? d.touch : d.land,
      count: snow ? 18 : 10,
      lifetime: snow ? [0.482, 0.794] : [0.314, 0.548],
      offsetOverPhase: at([x, 0.184, i === 0 ? 0.175 : -0.067]),
      size: snow ? [0.332, 0.734] : [0.184, 0.462],
      speed: [0.39, 1.198],
      velocity: [0.41, 0.811, 0.18],
      shape: sphere(0.213),
      rotation: [-180, 180],
      gravity: 0.8,
      sizeOverLifetime: [
        [0, 0.317],
        [0.34, 1],
        [1, 1.445],
      ],
      color: gradient(
        [0, '#fff6e0', 0],
        [0.123, snow ? '#e8fbff' : '#fed696', 0.787],
        [0.596, snow ? '#a7cee8' : '#cc967c', 0.39],
        [1, '#9b7454', 0],
      ),
      render: paint(sprite('wood_cloud')),
    }),
  );
  const showers = ([-1, 0, 1] as const).map((side, i) => {
    const early = i === 1,
      height = early ? 1.945 : 0.718;
    return part({
      ...shared,
      id: 'canopy_' + i,
      time: early ? 0.195 : stable(d.touch + 0.064 * i),
      count: early ? 5 : snow ? 22 : cherry ? 17 : 12,
      lifetime: early ? [0.793, 1.183] : snow ? [0.437, 0.67] : [0.708, 1.049],
      size: snow ? [0.048, 0.136] : [0.061, cherry ? 0.153 : 0.185],
      offsetOverPhase: at([early ? 0.163 : d.far, height, side * 0.394]),
      shape: sphere(early ? 0.43 : 0.368),
      speed: [0.276, early ? 0.812 : 1.447],
      rotation: [-177, 177],
      velocity: [early ? -0.317 : 0.544, early ? 0.071 : 1.276, side * 1.108],
      gravity: early ? 2.68 : snow ? 6.33 : 3.979,
      noise: drift(snow ? 0.073 : 0.567, 2.67),
      color: fade(d.tones[0], d.tones[1]),
      sizeOverLifetime: [
        [0, 0.29],
        [0.151, 1],
        [0.614, 0.86],
        [1, 0],
      ],
      render: paint(sprite(snow ? 'wood_cloud' : cherry ? 'wood_petal' : 'wood_leaf'), 2),
    });
  });
  return [...chips, ...puffs, ...showers];
}
// Miniature map units. Apply the conversion to distances, velocities and
// gravity together to keep ballistic landing times and pivots unchanged.
function miniature(e: Emitter): Emitter {
  const unit = (x: number) => stable(x * 0.58);
  const range = (x: Emitter['size']): Emitter['size'] =>
    Array.isArray(x) ? [unit(x[0]), unit(x[1])] : unit(x);
  if (e.render.mode === 'mesh')
    e.sizeOverLifetime = [
      [0, unit(1)],
      [1, unit(1)],
    ];
  else e.size = range(e.size);
  e.speed = range(e.speed);
  if (e.velocity) e.velocity = e.velocity.map(unit) as Vec3;
  if (e.gravity) e.gravity = unit(e.gravity);
  if (e.noise) e.noise.strength = unit(e.noise.strength);
  if (e.shape.type === 'sphere') e.shape.radius = unit(e.shape.radius);
  if (e.offsetOverPhase) for (const axis of e.offsetOverPhase) for (const key of axis) key[1] = unit(key[1]);
  return e;
}
export function fell(name: Tree): Fxir {
  const d = designs[name],
    element = name === 'spruce' ? 'ice' : 'nature';
  const fruit: Vec3[] = [
    [-0.186, 1.157, 0.782],
    [-0.706, 0.896, 0.497],
    [0.098, 1.609, -0.562],
  ];
  return defineEffect({
    id: 'death/' + name + '_fall',
    style: 'toon',
    seed: d.seed,
    duration,
    rigView: 'elevated',
    taxonomy: {
      role: 'death',
      attach: ['unit', 'point'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'pc',
    },
    phases: phases(['impact', seconds], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: element,
    elements: colors(element),
    emitters: [
      piece(name, d, 'root', name + '_root', () => ({ at: zero, rot: zero })),
      piece(name, d, 'crown', name + '_crown', (t) => crown(d, t)),
      piece(name, d, 'bough', name + '_bough', (t) => bough(d, t)),
      ...(name === 'apple'
        ? fruit.map((p, i) => piece(name, d, 'fruit_' + i, 'pippin', (t) => apple(d, p, i, t)))
        : []),
      ...shadows(d),
      ...debris(name, d),
    ].map(miniature),
  });
}
