// Electrical studies. Positions use metres in the same space as the anchor.
// A short-lived carrier places the discharge and all child particles together.
import {
  part,
  sphere,
  sprite,
  sheet,
  solid,
  fade,
  swell,
  glow,
  paint,
  streak,
  drift,
  bounce,
  stroke,
} from './layers';
import type { Emitter, Gradient, PhaseName, Vec3 } from './fxir';
type Anchor = Emitter['anchor'];
export const aperture = (
  id: string,
  phase: PhaseName,
  atTime: number,
  span: number,
  life: number,
  color: Gradient,
  anchor: Anchor = 'target',
): Emitter =>
  part({
    id,
    phase,
    time: atTime,
    anchor,
    lifetime: life,
    size: span,
    color,
    sizeOverLifetime: [
      [0, 0.6],
      [0.18, 1],
      [1, 0.15],
    ],
    render: glow(1.3, 4, sprite('optic_lens')),
  });
export function streamers(
  id: string,
  phase: PhaseName,
  a: Vec3,
  b: Vec3,
  time: number,
  width: number,
  life: number,
  anchor: Anchor = 'target',
  variant = 0,
): Emitter[] {
  const threads = stroke(id, phase, a, b, width, life, fade('#e9fcff', '#4272f5'), {
    time,
    anchor,
    texture: sprite('storm_bolt'),
    order: 2,
    intensity: 1.45,
  });
  const bolt = threads[1]!;
  bolt.textureSheet = { cols: 1, rows: 2, mode: 'fps', fps: 22, startFrame: variant % 2 };
  return threads;
}
export function filings(
  id: string,
  phase: PhaseName,
  count: number,
  speed: number,
  velocity: Vec3,
  life: number,
  anchor: Anchor = 'target',
): Emitter {
  return part({
    id,
    phase,
    anchor,
    count,
    lifetime: [life * 0.45, life],
    size: [0.012, 0.037],
    shape: sphere(0.032),
    speed: [0.23 * speed, speed],
    velocity,
    gravity: 6.8,
    color: fade('#fffbe9', '#ff9734'),
    collision: bounce,
    sizeOverLifetime: [
      [0, 1],
      [0.73, 0.65],
      [1, 0.05],
    ],
    render: streak(0.068, 2, 1.35),
  });
}
export function ozone(id: string, phase: PhaseName, anchor: Anchor = 'target'): Emitter {
  return part({
    id,
    phase,
    anchor,
    count: 5,
    shape: sphere(0.095),
    lifetime: [1.18, 2.12],
    size: [1.01, 1.62],
    rotation: [-23, 27],
    velocity: [0.09, 0.53, 0.02],
    noise: drift(0.19, 1.42),
    color: swell('#bfc8df', '#d4d7df', 0.71),
    sizeOverLifetime: [
      [0, 0.14],
      [0.45, 0.82],
      [1, 1.46],
    ],
    textureSheet: sheet,
    render: paint(sprite('smoke_plume'), -2),
  });
}
export function conductor(id: string, a: Vec3, b: Vec3, diameter: number, period: number): Emitter[] {
  return [
    ...stroke(id, 'loop', a, b, diameter, period, solid('#1d222c'), {
      anchor: 'source',
      texture: 'disc',
      order: -2,
    }),
    ...stroke(id + '_rim', 'loop', a, b, diameter * 0.54, period, solid('#677385'), {
      anchor: 'source',
      texture: 'soft_circle',
      order: -1,
    }),
  ];
}
export const panel = (tex: string, order = 0, intensity = 1): Emitter['render'] => ({
  ...paint(sprite(tex), order, intensity),
  mode: 'mesh',
  mesh: { procedural: 'quad' },
  cull: 'none',
});
