// A pair of shaped channels carry timed knots towards the same recipient.
// Keep the release and impact flares attached to their respective anchors.
import type { Emitter, Vec3 } from './fxir';
import { inscription, nib } from './channel';
import { part, glow, paint, sphere, sprite, fade, swell, gradient, stable, tau } from './layers';
export function filament(
  ink: string,
  edge: string,
  n: number,
  draw: number,
  sign: number,
  path: (t: number, a: number, s: number) => Vec3,
): Emitter[] {
  if (!(Number.isInteger(n) && n >= 10 && n <= 31 && draw > 0.12 && draw < 0.88 && Math.abs(sign) === 1))
    throw Error('Invalid channel');
  const hold = { phase: 'hold' as const, aim: true };
  const origin: Vec3 = [0, 0, 0];
  const nodes = ([-1, 1] as const).flatMap((s, index) => {
    const points = Array.from({ length: n + 1 }, (_, i): Vec3 => {
      if (i === 0) return origin;
      if (i === n) return [2, 0, 0];
      const u = i / n;
      const p = path(u, u * tau, s);
      if (!p.every(Number.isFinite)) throw Error('Bad channel point');
      return p.map(stable) as Vec3;
    });
    const list = sign > 0 ? points : points.slice().reverse();
    const offset = index * 0.116;
    return [
      ...inscription('channel_' + index, list, 0.202, draw, 1.091, fade('#1e1729', '#1e1729', 0.857), {
        ...hold,
        order: -3,
        time: offset,
        taper: 0.288,
      }),
      ...inscription(
        'sheath_' + index,
        list,
        0.148,
        draw,
        1.026,
        gradient([0, ink, 1], [0.319, ink, 0.962], [0.824, ink, 0.739], [1, ink, 0]),
        { ...hold, order: -2, time: offset, intensity: 0.97, taper: 0.312 },
      ),
      ...inscription('seam_' + index, list, 0.043, draw, 0.834, fade(edge, ink), {
        ...hold,
        order: 1,
        time: offset,
        intensity: 1.414,
        taper: 0.291,
      }),
      ...list.flatMap((p, i) =>
        i % 3 !== 0
          ? []
          : [0, 1].flatMap((j) =>
              nib('bead_' + index + '_' + i + '_' + j, p, 0.475, 0.279, fade(edge, ink), {
                ...hold,
                time: stable(offset + (draw * i) / n + j * 0.468),
                texture: sprite('spring_glint'),
                intensity: 2.256,
              }),
            ),
      ),
    ];
  });
  return [
    ...nib('muster', origin, 1.176, 0.463, swell(edge, ink), { aim: true }),
    ...nodes,
    ...(['source', 'target'] as const).flatMap((anchor, i) => [
      part({
        id: 'socket_' + i,
        phase: 'hold',
        anchor,
        time: stable(i * draw * 0.64),
        lifetime: 1.192,
        size: 1.459,
        color: swell('#171326', '#171326', 0.929),
        render: paint('soft_circle', -3),
      }),
      part({
        id: 'hit_' + i,
        phase: 'hold',
        anchor,
        time: stable(i * draw * 0.66),
        lifetime: 1.08,
        size: 1.148,
        color: swell(edge, ink),
        render: glow(1.477, 3, sprite('optic_lens')),
      }),
      part({
        id: 'scatter_' + i,
        phase: 'hold',
        anchor,
        time: stable(i * draw * 0.72 + 0.128),
        lifetime: [0.414, 0.927],
        count: 23,
        size: [0.073, 0.176],
        shape: sphere(0.109),
        speed: [0.333, 0.852],
        gravity: 0.692,
        color: fade(edge, ink),
        render: glow(1.879),
      }),
    ]),
  ];
}
