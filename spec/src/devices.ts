// The impact event starts at 1.4 seconds. The left limit of each moving
// assembly and its first pose on the return stroke have to coincide.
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

type Kind = 'forge' | 'iris' | 'rams' | 'owl';
type Pose = { at: Vec3; rot: Vec3 };
type Track = (t: number) => Pose;
type Path = NonNullable<Emitter['offsetOverPhase']>;
const settings = {
  forge: {
    id: 'forge_press',
    element: 'fire',
    yaw: -19,
    seed: 14001,
    hot: '#ffed80',
    edge: '#ff7023',
    unit: 0.736,
  },
  iris: {
    id: 'iris_spikes',
    element: 'nature',
    yaw: 17,
    seed: 14002,
    hot: '#fff897',
    edge: '#34ffc0',
    unit: 0.863,
  },
  rams: {
    id: 'twin_bumpers',
    element: 'earth',
    yaw: 16,
    seed: 14003,
    hot: '#fff6d6',
    edge: '#f79551',
    unit: 0.817,
  },
  owl: {
    id: 'thunder_idol',
    element: 'lightning',
    yaw: -12,
    seed: 14004,
    hot: '#9dfdff',
    edge: '#ae5bff',
    unit: 0.81,
  },
};
// FxInstance places systems at the start of a step and reports the hit
// at its end. Hold contact for a full 30 Hz step on both sides of the cue.
const wind = 0.214,
  snap = 1.061,
  hit = 1.4,
  contact = hit - 1 / 30,
  recoil = 1.482,
  clear = 2.109,
  ready = 3.427;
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

function animate(track: Track, start: number, end: number) {
  const keyframes = [wind, snap, contact, recoil, clear, ready, 0.866, 1.837, 2.712];
  const times = [
    ...new Set(
      [
        ...Array.from({ length: Math.round((end - start) * 60) + 1 }, (_, i) => start + i / 60),
        ...keyframes.filter((t) => t > start && t < end),
      ].map(stable),
    ),
  ].sort((a, b) => a - b);
  const poses = times.map(track);
  const path = (name: keyof Pose) =>
    ([0, 1, 2] as const).map((axis) => {
      const out: Path[0] = [];
      for (const [i, p] of poses.entries()) {
        const y = stable(p[name][axis]);
        if (out.length > 1 && out.at(-1)![1] === y && out.at(-2)![1] === y) out.pop();
        out.push([stable((times[i]! - start) / (end - start)), y]);
      }
      return out.length === 2 && out[0]![1] === out[1]![1] ? [out[0]!] : out;
    }) as Path;
  return { offsetOverPhase: path('at'), rotation3dOverPhase: path('rot') };
}

const setup = { anchor: 'source', space: 'local' } as const;
const pre = { ...setup, phase: 'anticipation' } as const;
const post = { ...setup, phase: 'impact' } as const;
const plunge = (t: number) => clamp((t - snap) / (contact - snap)) ** 2;
function rebound(t: number) {
  const p = clamp((t - recoil) / 0.326);
  return p * 4 * (1 - p);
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

export function devices(kind: Kind) {
  const d = settings[kind],
    local = (p: Vec3) => turn(p, d.yaw);
  const held = (p: Vec3, roll = 0, extraYaw = 0) => pose(local(p), [0, d.yaw + extraYaw, roll]);
  const parts: Emitter[] = [],
    extras: Emitter[] = [];
  function body(id: string, mesh: string, track?: Track, grow?: (t: number) => number) {
    const render = {
      mode: 'mesh',
      mesh: { file: 'meshes/device_' + kind + '_' + mesh + '.mesh.json' },
      texture: sprite('device_' + kind),
      blend: 'opaque',
      cull: 'back',
      intensity: 1,
    } as const;
    // Static assemblies stay alive through both strokes. Moving surfaces
    // overlap for 41 ms at an identical pose to avoid a gap at 30 Hz.
    const phaseList = track ? [pre, post] : [pre];
    for (const p of phaseList) {
      const back = p.phase === 'impact';
      const start = back ? hit : 0,
        end = back ? span : hit;
      const life = back ? stable(lifetime - hit) : track ? hit + 0.041 : lifetime;
      const sizeOverLifetime: Path[0] = grow
        ? Array.from({ length: Math.round(life * 60) + 1 }, (_, i) => {
            const t = i / Math.round(life * 60);
            return [stable(t), stable(grow(start + life * t))] as [number, number];
          })
        : [
            [0, 1],
            [1, 1],
          ];
      parts.push(
        part({
          ...p,
          id: (back ? 'return_' : 'part_') + id,
          lifetime: life,
          size: 1,
          maxParticles: 1,
          ...animate(track ?? (() => held(zero)), start, end),
          sizeOverLifetime,
          color: solid('#ffffff'),
          render,
        }),
      );
    }
  }
  let strike: Vec3;
  if (kind === 'forge') {
    body('base', 'gate');
    const die = (t: number) => {
      const lift = 1.148;
      const rest = 0.622;
      return (
        0.646 +
        rest +
        (lift - rest) * ease(t, wind, 0.907) -
        lift * plunge(t) +
        0.172 * rebound(t) +
        rest * ease(t, clear, ready)
      );
    };
    body('press', 'die', (t) => held([0, die(t), 0]));
    body('sleeve', 'sleeve', (t) => held([0, 1.953 + 0.5 * (die(t) - 0.646), 0]));
    strike = [0, 0.646, 0.591];
  } else if (kind === 'iris') {
    body('base', 'well');
    const open = (t: number) => 123 * (ease(t, wind, 0.966) - ease(t, 2.712, ready));
    for (let i = 0; i < 6; i++) {
      const a = i * 60;
      body('leaf_' + i, 'leaf', (t) => held(turn([-1.244, 0.638, 0], a), open(t), a));
    }
    const growth = (t: number) => 0.018 + 0.982 * (ease(t, 0.932, contact) - ease(t, clear, 2.712));
    body(
      'spines',
      'thorns',
      (t) => held([0, 0.557, 0], 0, 60 * ease(t, 0.932, contact) - 60 * ease(t, clear, 2.712)),
      growth,
    );
    strike = [0, 2.718, 0];
  } else if (kind === 'rams') {
    body('base', 'rails');
    const travel = (t: number) =>
      0.324 +
      0.207 * ease(t, wind, 0.86) -
      0.531 * plunge(t) +
      0.227 * rebound(t) +
      0.324 * ease(t, clear, ready);
    for (const s of [-1, 1]) {
      body(s < 0 ? 'west' : 'east', 'cart', (t) =>
        held([s * (0.812 + travel(t)), 0.501, 0], 0, s > 0 ? 180 : 0),
      );
    }
    strike = [0, 1.664, 0.403];
  } else {
    body('base', 'drum');
    const jump = (t: number) => 0.954 * (ease(t, 0.402, 0.962) - plunge(t)) + 0.179 * rebound(t);
    const flap = (t: number) =>
      -55 +
      78 * ease(t, wind, 0.621) -
      33 * ease(t, 0.621, 0.952) +
      21 * ease(t, snap, contact) +
      12 * rebound(t) -
      66 * ease(t, clear, ready);
    body('bird', 'mask', (t) => held([0, 0.727 + jump(t), 0]));
    for (const s of [-1, 1]) {
      body(s < 0 ? 'west' : 'east', 'wing', (t) =>
        held([s * 0.44, 1.409 + jump(t), -0.119], flap(t), s < 0 ? 180 : 0),
      );
    }
    strike = [0, 0.749, 0.548];
  }

  const glint = glow(1.49, 3, sprite('device_star'));
  const floorRing = flat(sprite('device_ring'), 1, 1.214);
  const contactPoint = local(strike);
  const absolute = (p: Vec3) => constant(local(p));
  const floor = kind === 'owl' ? 0.747 : kind === 'iris' ? 0.579 : 0.034;
  extras.push(
    part({
      ...pre,
      id: 'shade',
      lifetime,
      offsetOverPhase: absolute([0, 0.027, 0]),
      size: 4.953,
      sizeOverLifetime: [
        [0, 0.94],
        [1, 0.94],
      ],
      color: solid('#070e21', 0.792),
      render: flat(sprite('device_haze'), -2, 0.891),
    }),
    part({
      ...pre,
      id: 'warning',
      time: wind,
      lifetime: stable(hit - wind),
      offsetOverPhase: absolute([0, 0.039, 0]),
      size: 4.339,
      rotation: 13,
      sizeOverLifetime: [
        [0, 0.813],
        [0.37, 1.028],
        [0.54, 0.93],
        [0.73, 1],
        [1, 0.521],
      ],
      color: swell(d.edge, d.hot, 0.94),
      render: floorRing,
    }),
    part({
      ...pre,
      id: 'aim',
      time: snap - 0.199,
      lifetime: 0.407,
      offsetOverPhase: constant(contactPoint),
      size: 0.86,
      rotation: -19,
      sizeOverLifetime: [
        [0, 0.067],
        [0.439, 1],
        [1, 0.064],
      ],
      color: swell(d.hot, d.edge, 0.91),
      render: glint,
    }),
    part({
      ...post,
      id: 'hit',
      lifetime: 0.482,
      offsetOverPhase: constant(contactPoint),
      size: kind === 'iris' ? 1.529 : 1.98,
      rotation: 17,
      sizeOverLifetime: [
        [0, 0.42],
        [0.139, 1],
        [1, 0.15],
      ],
      color: fade('#fffbeb', d.hot, 0.94),
      render: glint,
    }),
    part({
      ...post,
      id: 'shock',
      lifetime: 0.522,
      offsetOverPhase: absolute([0, floor, 0]),
      size: kind === 'owl' ? 3.73 : 4.325,
      rotation: 17,
      sizeOverLifetime: [
        [0, 0.128],
        [0.353, 0.736],
        [1, 1],
      ],
      color: fade(d.hot, d.edge, 0.93),
      render: floorRing,
    }),
    part({
      ...post,
      id: 'flecks',
      time: 0.024,
      lifetime: [0.328, 0.819],
      count: kind === 'iris' ? 24 : 13,
      offsetOverPhase: constant(contactPoint),
      shape: sphere(0.132),
      velocity: [0, kind === 'iris' ? 0.188 : 0.925, 0],
      gravity: 2.628,
      speed: [0.579, 1.273],
      size: [0.096, 0.217],
      rotation: [-72, 72],
      color: fade(d.hot, d.edge, 0.95),
      render: glint,
    }),
  );
  for (const s of [-1, 1]) {
    const name = s < 0 ? 'west' : 'east';
    if (kind === 'forge') {
      extras.push(
        part({
          ...pre,
          id: name + '_steam',
          time: 0.616,
          count: 9,
          lifetime: [0.45, 1.017],
          offsetOverPhase: absolute([1.118 * s, 3.166, -0.321]),
          shape: sphere(0.111),
          velocity: local([s * 0.338, 0.435, 0.024]),
          speed: [0.167, 0.328],
          size: [0.241, 0.402],
          sizeOverLifetime: [
            [0, 0.241],
            [0.472, 1],
            [1, 1.466],
          ],
          rotation: [-104, 104],
          color: swell('#ffecad', '#a4d7e5', 0.698),
          render: paint(sprite('device_puff'), 1, 1.073),
        }),
      );
      extras.push(
        part({
          ...post,
          id: name + '_sparks',
          lifetime: [0.328, 0.769],
          count: 21,
          offsetOverPhase: absolute([s * 0.632, 0.66, 0.434]),
          shape: sphere(0.089),
          velocity: local([s * 1.726, 1.891, 0.705]),
          gravity: 6.555,
          speed: [0.432, 1.231],
          size: [0.063, 0.182],
          color: fade('#fffea3', d.edge, 0.979),
          render: glint,
        }),
      );
    } else if (kind === 'rams') {
      extras.push(
        part({
          ...post,
          id: name + '_dust',
          time: 0.021,
          lifetime: [0.462, 1.126],
          count: 11,
          offsetOverPhase: absolute([s * 0.821, 0.469, 0.592]),
          shape: sphere(0.148),
          velocity: local([s * 0.551, 0.287, 0.324]),
          speed: [0.291, 0.458],
          size: [0.161, 0.409],
          rotation: [-81, 79],
          sizeOverLifetime: [
            [0, 0.292],
            [0.531, 1.162],
            [1, 1.837],
          ],
          color: swell('#ffefd4', '#d38c45', 0.729),
          render: paint(sprite('device_puff'), 1, 1.056),
        }),
      );
    } else if (kind === 'owl') {
      extras.push(
        part({
          ...post,
          id: name + '_arc',
          lifetime: 0.39,
          offsetOverPhase: absolute([s * 1.149, 0.833, 0.659]),
          size: 1.831,
          rotation: s * -17,
          sizeOverLifetime: [
            [0, 0.329],
            [0.18, 0.948],
            [0.31, 0.34],
            [0.5, 1],
            [1, 0.05],
          ],
          color: fade('#d6ffff', '#ab71ff'),
          render: glow(1.398, 4, sprite('device_arc')),
        }),
      );
    } else {
      extras.push(
        part({
          ...post,
          id: name + '_pollen',
          time: 0.086,
          lifetime: [0.548, 1.271],
          count: 12,
          offsetOverPhase: absolute([s * 0.819, 1.691, 0.146]),
          shape: sphere(0.161),
          velocity: local([s * 0.426, 0.96, 0.229]),
          gravity: 1.591,
          speed: [0.311, 0.762],
          size: [0.046, 0.132],
          color: fade(d.hot, d.edge, 0.921),
          render: glint,
        }),
      );
    }
  }
  return defineEffect({
    id: 'ground_slam/' + d.id,
    style: 'toon',
    duration,
    seed: d.seed,
    rigView: 'elevated',
    taxonomy: {
      role: 'ground_slam',
      attach: ['caster', 'area'],
      lifecycle: 'one_shot',
      intensity: 'basic',
      perf: 'pc',
    },
    phases: phases(['anticipation', hit], ['impact', span], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: d.element,
    elements: colors(d.element),
    emitters: [...parts, ...extras].map((e) => inMetres(e, d.unit)),
  });
}
