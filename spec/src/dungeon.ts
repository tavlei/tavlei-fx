// Hazard timing in fractions of a loop. All parts share the origin one
// metre above ground. The warning lights and moving parts use the same clock.
import type { Emitter, Vec3, Gradient } from './fxir';
import { at, part, sprite, glow, flat, solid, fade, swell, sphere, sheet, drift, paint, stable } from './layers';
import { pulseTone } from './conditions';
import { foot } from './habitat';
export function hazard(period: number, tint: string, span = 3.216, y = -0.925): Emitter[] {
  return [
    ...foot('bed', period, span, y, '#211a29', sprite('pit_silt'), -6),
    ...at(
      [0, y + 0.011, 0],
      part({
        id: 'rim',
        phase: 'loop',
        lifetime: period,
        size: span,
        color: pulseTone('#822316', tint, 0.517, 0.829),
        render: flat(sprite('sign_range'), -4, 1.467),
      }),
    ),
  ];
}
export function piston(t: number, lift: number, top: number, drop: number, stop: number) {
  if (!(lift >= 0 && top > lift && drop >= top && stop > drop && stop <= 1)) throw Error('Invalid stroke timings');
  const q = Math.min(1, Math.max(0, Math.min((t - lift) / (top - lift), (stop - t) / (stop - drop))));
  return stable(q * q * (3 - 2 * q));
}
export function grit(id: string, p: Vec3, time: number, diameter = 1, ink = '#dfa46b'): Emitter[] {
  return [
    ...at(
      p,
      part({
        id,
        phase: 'loop',
        count: 13,
        shape: sphere(0.135),
        lifetime: [0.316, 0.762],
        size: [diameter * 0.449, diameter * 1.039],
        speed: [0.18, 0.72],
        gravity: 0.419,
        rotation: [-99, 96],
        velocity: [0.073, 0.337, 0],
        noise: drift(0.17),
        color: swell(ink, '#695973', 0.694),
        textureSheet: sheet,
        render: paint(sprite('smoke_wisp'), 3, 1.168),
      }),
      time,
    ),
    ...at(
      p,
      part({
        id: id + '_motes',
        phase: 'loop',
        count: 17,
        shape: sphere(0.134),
        lifetime: [0.138, 0.538],
        size: [0.021, 0.087],
        speed: [0.38, 1.348],
        velocity: [0, 0.82, 0],
        gravity: 3.24,
        color: fade('#ffeabd', ink),
        render: glow(1.332, 4),
      }),
      time,
    ),
  ];
}
export function beats(
  id: string,
  p: Vec3,
  period: number,
  flashes: number,
  tint: Gradient,
  span = 0.512,
  offset = 0,
): Emitter[] {
  if (!Number.isInteger(flashes) || flashes < 1 || flashes > 36) throw Error('Bad light count');
  return Array.from({ length: flashes }, (_, j) =>
    at(
      p,
      part({
        id: id + '_' + j,
        phase: 'loop',
        lifetime: (period * 0.711) / flashes,
        size: span,
        color: tint,
        render: glow(1.786, 3, sprite('optic_lens')),
      }),
      stable(((j * period) / flashes + offset) % period),
    ),
  ).flat();
}
