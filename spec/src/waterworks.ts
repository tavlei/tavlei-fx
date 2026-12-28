// Waterworks. Metres and seconds. Positions refer to the base of the model
// for loops, and to the point of contact with the water for one-shots.
import { defineEffect } from './dsl';
import type { Emitter, Vec3, Gradient, Range } from './fxir';
import {
  at,
  colors,
  fade,
  flat,
  gradient,
  paint,
  part,
  phases,
  solid,
  sphere,
  sprite,
  stable,
  streak,
} from './layers';

type Layers = Emitter[];
type Phase = 'loop' | 'impact';
type Keys = NonNullable<Emitter['sizeOverLifetime']>;
type Coat = 'quay' | 'reed' | 'foundry' | 'shoal' | 'bloom' | 'sheet';
const mats = {
  lion: 'quay',
  garden: 'reed',
  clapper: 'reed',
  mill: 'reed',
  wheel: 'reed',
  stem: 'quay',
  pipeline: 'foundry',
  valve: 'foundry',
  carp: 'shoal',
  tail: 'shoal',
  anchor: 'foundry',
  shank: 'foundry',
  chain: 'foundry',
  links: 'foundry',
  paddle: 'reed',
  pads: 'bloom',
  pollen: 'bloom',
  petal: 'bloom',
  canopy: 'sheet',
  crown: 'sheet',
  spire: 'sheet',
  surge: 'sheet',
} as const;
type Form = keyof typeof mats;
const white = '#ffffff';
const sheet = (fps: number): Emitter['textureSheet'] => ({ cols: 4, rows: 4, mode: 'fps', fps });
const vec = (v: Vec3) => v.map(stable) as Vec3;
export const tick = 1 / 120;
const lift = (phase: Phase, p: Vec3): Vec3 => vec([p[0], p[1] - (phase === 'loop' ? 0.96 : 0), p[2]]);
const t0 = (t: number) => stable(t + tick);

export function waters(id: string, seed: number, duration: number, emitters: Layers, lastImpact?: number) {
  const loop = !lastImpact;
  const role = loop ? 'environment_loop' : 'splash';
  return defineEffect({
    id: role + '/' + id,
    style: 'realistic',
    seed,
    duration,
    ...(id === 'lotus_open' || id === 'oar_pull' ? { rigView: 'elevated' } : {}),
    taxonomy: {
      role,
      attach: ['point'],
      lifecycle: loop ? 'loop' : 'one_shot',
      intensity: loop ? 'idle' : 'basic',
      perf: 'pc',
    },
    phases: loop
      ? phases(['loop', duration])
      : phases(['impact', lastImpact!], ['linger', stable(duration - 0.2)], ['dissipation', duration]),
    motion: { kind: 'none' },
    defaultElement: 'water',
    elements: colors('water'),
    materials: { surface: { nodes: [{ node: 'flipbook', blend: true }] } },
    emitters,
  });
}

// A fixed nozzle needs only a single placement carrier and one child
// system. Bursts refer to the full effect clock, including across loops.
function source(p: Vec3, child: Emitter, times: number[], peak: number): Layers {
  const phase = child.phase as Phase;
  const [carrier, stream] = at(lift(phase, p), child);
  carrier!.bursts = times.map((t) => ({ time: t0(t), count: 1 }));
  carrier!.maxParticles = Math.max(4, Math.ceil(peak * 0.05) + 2);
  const life = Array.isArray(child.lifetime) ? child.lifetime[1] : child.lifetime;
  stream!.maxParticles = child.bursts[0]!.count * (Math.ceil(life * peak) + 2);
  return [carrier!, stream!];
}
export const times = (count: number, period: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => stable(offset + (i * period) / count));

export function model(
  id: string,
  form: Form,
  phase: Phase,
  p: Vec3,
  life: number,
  opts: {
    time?: number;
    spin?: Vec3;
    velocity?: Vec3;
    size?: number;
    curve?: Keys;
    hue?: Gradient;
    order?: number;
    coat?: Coat;
    gravity?: number;
    gain?: number;
    fps?: number;
  } = {},
): Layers {
  const coat = opts.coat ?? mats[form],
    film = coat === 'sheet';
  return at(
    lift(phase, p),
    part({
      id,
      phase,
      lifetime: stable(life),
      size: stable(opts.size ?? 1),
      rotation3d: vec(opts.spin ?? [0, 0, 0]),
      color: opts.hue ?? solid(white),
      ...(opts.velocity ? { velocity: vec(opts.velocity) } : {}),
      ...(opts.gravity ? { gravity: opts.gravity } : {}),
      ...(opts.curve ? { sizeOverLifetime: opts.curve } : {}),
      ...(film ? { textureSheet: sheet(opts.fps ?? 16) } : {}),
      render: {
        ...paint(sprite('ww_' + coat), opts.order ?? 1, opts.gain ?? (film ? 1.067 : 0.964)),
        mode: 'mesh',
        mesh: { file: 'meshes/ww_' + form + '.mesh.json' },
        cull: film || form === 'petal' ? 'none' : 'back',
        ...(film ? { material: 'surface' } : {}),
      },
    }),
    t0(opts.time ?? 0),
  );
}
export function fixture(form: Form, period: number, shadow: number): Layers {
  return [
    ...at(
      [0, -0.949, 0],
      part({
        id: 'shade',
        phase: 'loop',
        lifetime: period + 0.0001,
        size: shadow,
        color: solid('#080f28', 0.8),
        render: flat('soft_circle', -5),
      }),
      tick,
    ),
    ...model('structure', form, 'loop', [0, 0, 0], period + 0.0001, { order: 0 }),
  ];
}

type Pose = { p: Vec3; spin?: Vec3; size?: number; opacity?: number };
// The FXIR rotation is a launch angle. Sample it on whole simulation ticks,
// and move continuously between the two endpoints with velocity.
export function animate(
  form: Form,
  phase: Phase,
  start: number,
  duration: number,
  n: number,
  pose: (t: number) => Pose,
  options: { order?: number; id?: string; coat?: Coat } = {},
): Layers {
  const step = duration / n;
  if (Math.abs(step * 60 - Math.round(step * 60)) > 0.000001 || n < 2)
    throw Error('Use whole simulation ticks');
  return Array.from({ length: n }, (_, i) => {
    const b = pose(i / n),
      end = pose((i + 1) / n);
    const v = b.p.map((x, k) => (end.p[k]! - x) / step) as Vec3;
    return model((options.id ?? form) + '_' + i, form, phase, b.p, step + 0.0001, {
      spin: b.spin,
      size: b.size,
      velocity: v,
      time: start + step * i,
      order: options.order ?? 2,
      coat: options.coat,
      hue: solid(white, stable(b.opacity ?? 1)),
    });
  }).flat();
}
export function pool(
  id: string,
  phase: Phase,
  p: Vec3,
  width: number,
  life: number,
  opts: { time?: number; fps?: number; order?: number; alpha?: number } = {},
): Layers {
  const a = opts.alpha ?? 0.95;
  return at(
    lift(phase, p),
    part({
      id,
      phase,
      lifetime: stable(life + 0.0001),
      size: width,
      textureSheet: sheet(opts.fps ?? (phase === 'loop' ? stable((16 * Math.round(life * 0.7)) / life) : 13)),
      color:
        phase === 'loop'
          ? solid(white, a)
          : gradient([0, white, 0], [0.095, white, a], [0.754, white, a], [1, white, 0]),
      render: { ...flat(sprite('ww_pool'), opts.order ?? 1, 1.1), material: 'surface' },
    }),
    t0(opts.time ?? 0),
  );
}

export function eddy(
  id: string,
  phase: Phase,
  p: Vec3,
  size: number,
  life: number,
  starts: number[],
  a = 0.94,
  order = 4,
): Layers {
  const t = starts.length > 1 ? 1 / (starts[1]! - starts[0]!) : 1;
  return source(
    p,
    part({
      id,
      phase,
      size,
      lifetime: life,
      rotation: [0, 360],
      sizeOverLifetime: [
        [0, 0.075],
        [0.24, 0.522],
        [0.6, 0.829],
        [1, 1],
      ],
      color: gradient([0, white, 0], [0.12, white, a], [0.65, white, a * 0.66], [1, white, 0]),
      render: flat(sprite('ww_ring'), order, 1.452),
    }),
    starts,
    t,
  );
}

type Spout = {
  phase?: Phase;
  frames: number[];
  life: Range;
  v: Vec3;
  size: Range;
  count?: number;
  spread?: number;
  speed?: Range;
  gravity?: number;
  hue?: Gradient;
  kind?: 'thread' | 'bead' | 'froth';
  stretch?: number;
  curve?: Keys;
  order?: number;
  gain?: number;
  shape?: Emitter['shape'];
};
export function spray(id: string, p: Vec3, opt: Spout): Layers {
  const { phase = 'loop', frames, kind = 'bead', count = 1, order = 4, gain = 1.42 } = opt;
  const peak =
    frames.length < 2 ? 1 : Math.min(60, 1 / Math.min(...frames.slice(1).map((t, i) => t - frames[i]!)));
  const tx = sprite('ww_' + kind);
  const render = opt.stretch ? streak(opt.stretch, order, gain, tx) : paint(tx, order, gain);
  return source(
    p,
    part({
      id,
      phase,
      lifetime: opt.life,
      size: opt.size,
      velocity: vec(opt.v),
      gravity: opt.gravity ?? 9.81,
      count,
      speed: opt.speed ?? 0,
      shape: opt.shape ?? sphere(opt.spread ?? 0.018),
      color: opt.hue ?? fade(white, '#bcf5ff', 0.99),
      ...(phase === 'impact'
        ? { collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 } }
        : {}),
      ...(opt.curve ? { sizeOverLifetime: opt.curve } : {}),
      render,
    }),
    frames,
    peak,
  );
}

export function jet(
  id: string,
  p: Vec3,
  v: Vec3,
  life: number,
  period: number,
  width = 0.12,
  gravity = 9.81,
): Layers {
  const frames = times(Math.round(period * 40), period);
  return [
    ...spray(id + '_ribbon', p, {
      frames,
      v,
      life,
      kind: 'thread',
      gravity,
      spread: width * 0.039,
      size: width,
      stretch: 0.084,
      gain: 1.46,
      curve: [
        [0, 1.17],
        [0.37, 0.79],
        [0.88, 0.66],
        [1, 0.29],
      ],
      hue: gradient([0, '#85cefa', 1], [0.39, '#4ccce8', 1], [0.81, '#a6efff', 1], [1, white, 0.52]),
    }),
    ...spray(id + '_flecks', p, {
      frames: times(Math.round(period * 21), period),
      v,
      life: [life * 0.71, life * 1.04],
      gravity,
      size: [width * 0.131, width * 0.46],
      spread: width * 0.259,
      speed: [0.017, 0.182],
      stretch: 0.023,
      order: 5,
      gain: 1.789,
    }),
  ];
}

export function landing(id: string, p: Vec3, period: number, radius: number): Layers {
  return [
    ...spray(id + '_foam', p, {
      frames: times(Math.round(12 * period), period),
      v: [0, 0.623, 0],
      kind: 'froth',
      life: [0.238, 0.401],
      size: [0.193, 0.371],
      spread: 0.082,
      count: 2,
      speed: 0.28,
      gravity: 3.047,
      hue: fade('#f3fffe', '#46c5e3', 0.91),
      order: 6,
    }),
    ...spray(id + '_beads', p, {
      frames: times(Math.round(13 * period), period),
      v: [0, 1.032, 0],
      life: [0.209, 0.394],
      size: [0.027, 0.078],
      count: 3,
      speed: [0.373, 1.137],
      gravity: 9.15,
      shape: sphere(0.067),
      stretch: 0.014,
      order: 7,
    }),
    ...eddy(id + '_ring', 'loop', p, radius, 0.71, times(Math.round(4 * period), period)),
  ];
}

export function burst(id: string, p: Vec3, t: number, k = 1, drift = 0): Layers {
  const frames = [t];
  const phase = 'impact';
  return [
    ...spray(id + '_crest', p, {
      phase,
      frames,
      v: [drift, 3.261 * k, 0],
      shape: sphere(0.09 * k),
      count: 19,
      speed: [0.592 * k, 1.897 * k],
      size: [0.037 * k, 0.115 * k],
      life: [0.384, 0.89],
      stretch: 0.036,
      order: 5,
    }),
    ...spray(id + '_mist', p, {
      phase,
      frames,
      v: [drift, 2.811 * k, 0],
      shape: sphere(0.097 * k),
      count: 45,
      speed: [1.071 * k, 2.07 * k],
      size: [0.013 * k, 0.061 * k],
      life: [0.342, 0.773],
      gravity: 10.8,
      order: 5,
    }),
    ...spray(id + '_foam', p, {
      phase,
      frames,
      v: [drift, 0.968 * k, 0],
      kind: 'froth',
      shape: sphere(0.113 * k),
      count: 11,
      speed: [0.642 * k, 1.347 * k],
      gravity: 6.737,
      life: [0.331, 0.55],
      size: [0.167 * k, 0.426 * k],
      curve: [
        [0, 0.418],
        [0.27, 1],
        [1, 0.548],
      ],
      hue: fade('#e4ffff', '#30bddd', 0.938),
      order: 6,
    }),
    ...eddy(id + '_wave', phase, p, 2.333 * k, 0.969, [t, t + 0.129]),
  ];
}
