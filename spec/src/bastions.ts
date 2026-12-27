import { type Emitter } from './fxir';
import { type bastions } from './summoning';
import { type surfaces } from './contacts';
import { clockwork } from './machinery';
import { motePath } from './seals';
import { answer, eject, pulseTone } from './conditions';
import { cycle16 } from './rupture';
import { at, part, sprite, paint, glow, fade, swell } from './layers';
type Key = keyof typeof bastions extends `wall_${infer Id}` ? Id : never;
// Contact is independent of the moving mesh. Absorb a second strike
// before the first shield cycle has completed without losing the pose.
export function bastion(
  key: Key,
  surface: (typeof surfaces)[number],
  period: number,
  yaw: number,
  roll: number,
  ink: string,
  edge: string,
  angle: number,
  n: number,
  reflection = 3.218,
): Emitter[] {
  return [
    ...clockwork(
      'guard',
      ('wall_' + key) as keyof typeof bastions,
      period,
      Math.round(period * 20),
      (u, a) => ({
        p: [0.076 * Math.sin(a), 0.049 + 0.073 * Math.sin(a * 2), 0.151],
        spin: [-7 + 4 * Math.sin(a), yaw * Math.cos(a), roll * Math.sin(a)],
      }),
      { smooth: true, gain: 1.206 },
    ),
    ...at(
      [0, 0, -0.183],
      part({
        id: 'reflected',
        phase: 'loop',
        size: reflection,
        lifetime: period,
        color: pulseTone(ink, edge, 0.266, 0.512),
        render: paint('soft_circle', -4),
      }),
    ),
    ...motePath(
      'rim',
      period,
      n,
      (a) => [1.126 * Math.cos(a), 1.185 * Math.sin(a), 0.25 * Math.sin(3 * a)],
      swell(edge, ink),
      0.172,
      0.61,
      'spring_glint',
      0.116,
    ),
    ...answer('flash', [0, 0.032, 0.592], 2.316, 0.434, edge, ink, 'optic_lens', 0, angle),
    ...at(
      [0, 0.028, 0.514],
      part({
        anchor: 'source',
        id: 'block',
        phase: 'proc',
        lifetime: 0.641,
        size: 2.978,
        textureSheet: cycle16(),
        rotation: angle,
        color: fade(edge, ink),
        render: glow(1.034, 4, sprite('knock_' + surface)),
      }),
    ),
    eject(
      'chips',
      0.491,
      19,
      0.716,
      0.137,
      1.148,
      [0, 0.343, 0.811],
      1.269,
      fade(edge, ink),
      paint('spark', 6, 1.469),
    ),
  ];
}
