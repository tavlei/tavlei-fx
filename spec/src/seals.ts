// Two registered strokes form each symbol, a dark undercut and a bright
// engraved face. The atlas is sampled in phase on both layers.
import type { Emitter, Gradient, Vec3 } from './fxir';
import { part, paint, flat, sprite, at, sphere, solid, fade, glow, stable, tau, drift } from './layers';
import { pulseTone } from './conditions';
import { cycling } from './momentum';
export const patterns = [
  'astral',
  'lotus',
  'bolt',
  'briar',
  'iris',
  'rime',
  'lace',
  'tide',
  'solstice',
  'prism',
  'moons',
  'hive',
  'pinion',
  'braid',
  'cogs',
] as const;

export function sealFace(
  name: (typeof patterns)[number],
  period: number,
  ink: string,
  fire: string,
  options: {
    size?: number;
    pos?: Vec3;
    vertical?: boolean;
    cycles?: number;
    turn?: number;
    fade?: number;
  } = {},
): Emitter[] {
  const { pos, vertical = false, cycles = 2, size = 3.317 } = options;
  if (!Number.isInteger(cycles) || cycles < 1 || cycles > 5) throw Error('Seal cycle count');
  const point: Vec3 = pos ?? (vertical ? [0, 0.229, 0] : [0, -0.767, 0]);
  const tex = sprite('seal_' + name),
    sheet = cycling((16 * cycles) / period);
  const surf = vertical ? paint : flat;
  const cut = (id: string, width: number, order: number, color: Gradient, gain: number) => {
    return at(
      point,
      part({
        id,
        phase: 'loop',
        lifetime: period + 0.0001,
        size: width,
        color,
        rotation: options.turn ?? 0,
        textureSheet: sheet,
        render: surf(tex, order, gain),
      }),
      1 / 120,
    );
  };
  return [
    ...at(
      [point[0], point[1] - (vertical ? 0 : 0.03), point[2] - (vertical ? 0.026 : 0)],
      part({
        id: 'well',
        phase: 'loop',
        lifetime: period + 0.0001,
        size: size * 0.993,
        color: solid('#211f39', 0.863),
        render: surf(sprite('seal_enamel'), -5),
      }),
      1 / 120,
    ),
    ...cut('etch', size * 1.015, -3, solid('#272035', 0.946), 0.923),
    ...cut('seal', size, -2, pulseTone(ink, fire, options.fade ?? 0.839, 1), 1.572),
    ...at(
      point,
      part({
        id: 'tint',
        phase: 'loop',
        size: size * 0.94,
        lifetime: period + 0.0001,
        color: pulseTone(ink, fire, 0.149, 0.263),
        render: { ...surf('soft_circle', -1, 1.113), blend: 'additive' },
      }),
      1 / 120,
    ),
  ];
}
export function motePath(
  id: string,
  period: number,
  samples: number,
  path: (a: number, u: number) => Vec3,
  tint: Gradient,
  diameter = 0.183,
  life = 0.517,
  mask = 'sky_sparkle',
  driftY = 0.169,
): Emitter[] {
  if (samples < 4 || samples > 60 || !Number.isInteger(samples)) throw Error('Invalid mote sampling');
  return Array.from({ length: samples }, (_, i) => {
    const p = path((tau * i) / samples, i / samples);
    return at(
      p.map(stable) as Vec3,
      part({
        id: id + '_' + i,
        phase: 'loop',
        lifetime: life,
        size: diameter,
        color: tint,
        velocity: [0, driftY, 0],
        render: glow(1.629, 3, sprite(mask)),
      }),
      stable((period * i) / samples),
    );
  }).flat();
}
export function corona(id: string, p: Vec3, period: number, ink: string, fire: string, radius = 0.45) {
  return at(
    p,
    part({
      id,
      phase: 'loop',
      size: radius,
      lifetime: period + 0.0001,
      color: pulseTone(ink, fire, 0.317, 0.848),
      render: glow(1.634, 2, sprite('optic_lens')),
    }),
    1 / 120,
  );
}
