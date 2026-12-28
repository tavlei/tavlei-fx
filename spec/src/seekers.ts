// Reusable FXIR parts for guided shots. All layers stay in the projectile's
// moving local space until they detach as a world-space wake or hit spark.
import { defineEffect } from './dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from './fxir';
import { part, fade, paint, solid, glow, sprite, gradient, sphere, stable, phases, colors } from './layers';

const coats = {
  swift: 'brass',
  swift_far: 'brass',
  swift_near: 'brass',
  kernel: 'seed',
  leaf: 'seed',
  ray: 'tide',
  ray_far: 'tide',
  ray_near: 'tide',
  lantern: 'ember',
  ribbon: 'ember',
  flake: 'ice',
  shard: 'ice',
  singularity: 'void',
  dial: 'void',
  facet: 'void',
} as const;
type Form = keyof typeof coats;
type Fleck = 'gear' | 'plume' | 'flare' | 'lens' | 'leaf' | 'drop';
type Tint = { ink: string; middle: string; high: string };
type Curve = NonNullable<Emitter['sizeOverLifetime']>;
export const cel = (ink: string, middle: string, high: string): Tint => ({ ink, middle, high });
export const polar = (angle: number, r: number, z = 0): Vec3 => [
  stable(r * Math.cos(angle)),
  stable(r * Math.sin(angle)),
  stable(z),
];
const vec = (v: Vec3) => v.map(stable) as Vec3;
const painted = (form: Form, order: number): Emitter['render'] => ({
  ...paint(sprite('seek_' + coats[form]), order, 1.1),
  mode: 'mesh',
  mesh: { file: 'meshes/seek_' + form + '.mesh.json' },
  cull: 'back',
});
// Phase entry is sampled at the start of a step, while quarks ages a particle
// through that step before drawing. Allow a full 24 Hz frame before the model
// contracts into the hit. The highlight covers the last 26 ms of the handoff.
function traveller(form: Form, flight: number, size: number, order: number) {
  const lifetime = stable(flight + 0.068);
  return part({
    id: form,
    phase: 'travel',
    space: 'local',
    aim: true,
    lifetime,
    size,
    sizeOverLifetime: [
      [0, 1],
      [stable((flight + 0.042) / lifetime), 1],
      [1, 0.01],
    ],
    color: solid('#ffffff'),
    render: painted(form, order),
  });
}

export function body(form: Form, flight: number, size: number, spin: Vec3 = [0, 0, 0], order = 3): Emitter {
  return { ...traveller(form, flight, size, order), rotation3d: vec(spin) };
}

// Sample the angular motion into linear curves. A single live mesh spans the
// flight even when the renderer skips a key. Preserve full turns in degrees.
export function pose(
  form: Form,
  life: number,
  size: number,
  spin: (u: number) => Vec3,
  order = 3,
  id: string = form,
): Emitter {
  const count = Math.ceil(48 * life);
  const samples = Array.from({ length: count + 1 }, (_, i) => vec(spin(i / count)));
  const axis = (index: 0 | 1 | 2): Curve => {
    const first = samples[0]![index];
    if (samples.every((key) => key[index] === first)) return [[0, first]];
    return samples.map((s, i) => [stable(i / count), s[index]]);
  };
  return { ...traveller(form, life, size, order), id, rotation3dOverPhase: [axis(0), axis(1), axis(2)] };
}

export function seek(
  id: string,
  element: string,
  seed: number,
  intro: number,
  flight: number,
  height: number,
  tail: number,
  layers: Emitter[],
  impact = 0.32,
) {
  const end = stable(intro + flight),
    duration = stable(end + tail);
  return defineEffect({
    id: 'projectile/' + id,
    style: 'toon',
    seed,
    duration,
    taxonomy: {
      role: 'projectile',
      attach: ['from_to'],
      lifecycle: 'one_shot',
      intensity: 'damage',
      perf: 'pc',
    },
    phases: phases(
      ['anticipation', intro],
      ['travel', end],
      ['impact', stable(end + impact)],
      ['dissipation', duration],
    ),
    motion: { kind: 'homing', height },
    defaultElement: element,
    elements: colors(element),
    emitters: layers,
  });
}

export function launch(time: number, t: Tint, sigil: Fleck, radius: number) {
  return [
    part({
      id: 'wind_up',
      phase: 'anticipation',
      lifetime: time,
      size: radius,
      rotation: 16,
      sizeOverLifetime: [
        [0, 0.23],
        [0.59, 1],
        [0.85, 0.8],
        [1, 0.24],
      ],
      color: fade(t.high, t.middle),
      render: paint(sprite('seek_' + sigil), 1),
    }),
    part({
      id: 'charge',
      phase: 'anticipation',
      lifetime: time + 0.104,
      size: 0.74,
      color: gradient([0, t.ink, 0], [0.64, t.middle, 0.85], [0.84, t.high, 1], [1, t.high, 0]),
      render: glow(1.07),
    }),
  ];
}
export function wake(flight: number, t: Tint, width: number, span: number) {
  span = stable(span * 1.37);
  const life = stable(flight + span);
  return [
    part({
      id: 'wake',
      phase: 'travel',
      space: 'local',
      lifetime: life,
      size: stable(width * 1.47),
      color: gradient(
        [0, t.high, 0.66],
        [0.16, t.middle, 0.96],
        [stable(flight / life), t.middle, 0.88],
        [1, t.ink, 0],
      ),
      trail: {
        lifetime: span / life,
        minVertexDistance: 0,
        width: [
          [0, 0.3],
          [0.22, 1],
          [0.75, 0.68],
          [1, 0],
        ],
        colorOverTrail: gradient([0, '#ffffff', 0.92], [0.66, '#ffffff', 0.79], [1, '#ffffff', 0]),
      },
      render: paint('soft_circle', -2, 1.19),
    }),
    part({
      id: 'halo',
      phase: 'travel',
      space: 'local',
      lifetime: flight,
      size: 1.21,
      color: gradient([0, t.ink, 0.23], [0.12, t.middle, 0.53], [0.78, t.middle, 0.45], [1, t.ink, 0]),
      render: paint('soft_circle', -1, 1.04),
    }),
  ];
}

type DustOptions = {
  life?: number;
  velocity?: Vec3;
  gravity?: number;
  rate?: number;
  spread?: number;
  time?: number;
  order?: number;
  spin?: number;
  sizeKeys?: Curve;
};
export function flecks(
  id: string,
  phase: PhaseName,
  texture: Fleck,
  size: number,
  count: number,
  color: Gradient,
  o: DustOptions = {},
): Emitter {
  const rate = o.rate ?? 0;
  return part({
    id,
    phase,
    loop: rate > 0,
    aim: phase === 'travel',
    count,
    rate,
    time: o.time ?? 0,
    gravity: o.gravity ?? 0,
    velocity: vec(o.velocity ?? [0, 0, 0]),
    shape: sphere(0.036),
    speed: o.spread ?? 0,
    lifetime: o.life ?? 0.48,
    size,
    rotation: o.spin ?? [-65, 65],
    sizeOverLifetime: o.sizeKeys ?? [
      [0, 0.35],
      [0.168, 1],
      [0.594, 0.75],
      [1, 0.014],
    ],
    color,
    render: paint(sprite('seek_' + texture), o.order ?? 1, 1.13),
  });
}

export function shard(
  id: string,
  form: Form,
  spin: Vec3,
  life: number,
  size: number,
  velocity: Vec3,
  opts: { time?: number; gravity?: number; curve?: Curve; order?: number } = {},
) {
  return part({
    id,
    phase: 'impact',
    time: opts.time ?? 0,
    size,
    lifetime: life,
    rotation3d: vec(spin),
    gravity: opts.gravity ?? 0,
    velocity: vec(velocity),
    sizeOverLifetime: opts.curve ?? [
      [0, 0.148],
      [0.24, 1],
      [0.66, 0.819],
      [1, 0.016],
    ],
    color: solid('#ffffff'),
    render: painted(form, opts.order ?? 2),
  });
}

export function flash(t: Tint, r: number, time = 0.0) {
  return [
    part({
      id: 'contact',
      phase: 'impact',
      time,
      lifetime: 0.191,
      size: r,
      sizeOverLifetime: [
        [0, 0.462],
        [0.25, 1.26],
        [0.86, 0.376],
        [1, 0.032],
      ],
      color: fade(t.high, t.middle),
      render: paint(sprite('seek_flare'), 6, 1.38),
    }),
    part({
      id: 'afterglow',
      phase: 'impact',
      time,
      lifetime: 0.33,
      size: stable(r * 0.932),
      color: fade(t.middle, t.ink, 0.63),
      render: paint('soft_circle', -1, 1.07),
    }),
    part({
      id: 'outline',
      phase: 'impact',
      time,
      lifetime: 0.29,
      size: stable(r * 0.98),
      sizeOverLifetime: [
        [0, 0.26],
        [0.27, 0.73],
        [0.8, 1],
        [1, 1.075],
      ],
      color: gradient([0, t.high, 1], [0.15, t.middle, 0.94], [0.67, t.ink, 0.86], [1, t.ink, 0]),
      render: paint('ring_hard', 0, 1.09),
    }),
  ];
}
