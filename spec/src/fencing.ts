// One motion study per atlas. The dark body and white-hot edge share
// the same UVs and phase. Draw in the plane facing the player.
import type { Emitter, Gradient, Vec3 } from './fxir';
import { at, fade, paint, part, sprite, solid, glow, swell, streak, sphere, stable, gradient } from './layers';

export const strokes = [
  'swallow',
  'orchid',
  'widow',
  'triskelion',
  'stag',
  'manta',
  'rift',
  'viper',
  'crescent',
  'tornado',
  'boar',
  'fold',
  'lattice',
  'dawn',
  'thorn',
  'helix',
  'ripple',
  'sunburst',
  'crane',
  'scorpion',
  'rapier',
  'eight',
  'hurricane',
  'fang',
] as const;
type Arc = (typeof strokes)[number];
type Specs = {
  size?: number;
  offset?: Vec3;
  turn?: number;
  delay?: number;
  gain?: number;
  shade?: string;
  drift?: Vec3;
};
export function sweep(id: string, key: Arc, life: number, ink: string, edge: string, opt: Specs = {}): Emitter[] {
  if (life < 0.22 || life > 1.517 || !Number.isFinite(life)) throw Error('Slash duration');
  const mask = sprite('cut_' + key);
  const base = opt.size ?? 3.13;
  const sheet = { cols: 4, rows: 4, mode: 'lifetime' as const };
  const p: Vec3 = opt.offset ?? [0, 0.254, 0];
  const trace = (name: string, size: number, color: Gradient, render: Emitter['render']) =>
    at(
      p,
      part({
        id: id + '_' + name,
        phase: 'impact',
        anchor: 'source',
        lifetime: life,
        size,
        color,
        rotation: opt.turn ?? 0,
        textureSheet: sheet,
        velocity: opt.drift ?? [0, 0, 0],
        render,
      }),
      opt.delay ?? 0,
    );
  return [
    ...trace('shade', base, solid(opt.shade ?? '#261832', 0.9), paint(sprite('edge_' + key), -2, 1.076)),
    ...trace(
      'body',
      base,
      gradient([0, ink, 1], [0.141, edge, 1], [0.417, ink, 0.965], [1, ink, 0.571]),
      paint(mask, 0, opt.gain ?? 1.455),
    ),
    ...trace(
      'shine',
      base * 0.976,
      gradient([0, edge, 0.916], [0.204, edge, 0.979], [0.474, ink, 0.52], [1, ink, 0]),
      glow(0.839, 1, mask),
    ),
  ];
}
export function nick(
  id: string,
  point: Vec3,
  time: number,
  angle: number,
  ink: string,
  edge: string,
  scale = 1,
): Emitter[] {
  const a = (angle * Math.PI) / 180;
  const dir: Vec3 = [stable(1.671 * Math.cos(a)), stable(1.671 * Math.sin(a)), 0.112];
  return [
    ...at(
      point,
      part({
        id: id + '_flare',
        anchor: 'source',
        phase: 'impact',
        lifetime: 0.217,
        size: 0.969 * scale,
        rotation: angle,
        color: fade(edge, ink),
        render: glow(1.763, 4, sprite('optic_lens')),
      }),
      time,
    ),
    ...at(
      point,
      part({
        id: id + '_embers',
        anchor: 'source',
        phase: 'impact',
        lifetime: [0.187, 0.514],
        count: 17,
        size: [0.024, 0.071 * scale],
        shape: sphere(0.066),
        speed: [0.287, 1.471],
        velocity: dir,
        gravity: 2.362,
        color: fade(edge, ink),
        render: streak(0.081, 3, 1.391),
      }),
      time,
    ),
  ];
}
export function hilt(pos: Vec3, time: number, ink: string, edge: string): Emitter[] {
  return at(
    pos,
    part({
      id: 'hint',
      phase: 'anticipation',
      size: 0.684,
      lifetime: time + 0.116,
      color: swell(edge, ink),
      render: glow(1.274, 1, sprite('sky_sparkle')),
    }),
  );
}
