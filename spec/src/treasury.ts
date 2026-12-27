// A vertical shaft and its bright core sit behind a turning relic.
// The moving mesh and the radial particles share one reward clock.
import { type Emitter } from './fxir';
import { type treasury } from './summoning';
import { clockwork } from './machinery';
import { sealFace, motePath, type patterns } from './seals';
import { stroke, radial, fade, stable } from './layers';
import { pulseTone } from './conditions';
type Token = keyof typeof treasury extends `vault_${infer T}` ? T : never;
export function relicBeam(
  name: Token,
  stamp: (typeof patterns)[number],
  duration: number,
  pitch: number,
  yaw: number,
  bob: number,
  drift: number,
  ink: string,
  edge: string,
): Emitter[] {
  const n = Math.round(20 * duration);
  if (
    !(
      n >= 42 &&
      n <= 76 &&
      Math.abs(n - duration * 20) < 0.00001 &&
      bob >= 0 &&
      bob <= 0.238 &&
      Math.abs(pitch) <= 25 &&
      Math.abs(yaw) <= 54
    )
  )
    throw Error('Invalid beacon pose');
  const column = (id: string, x: number, top: number, w: number, opacity: number) =>
    stroke(
      id,
      'loop',
      [x, -0.911, -0.392],
      [x, top, -0.392],
      w,
      stable(duration + 0.0001),
      pulseTone(ink, edge, opacity * 0.583, opacity),
      { texture: 'soft_circle', anchor: 'source', order: -3, time: 1 / 120, intensity: 1.231 },
    );
  return [
    ...sealFace(stamp, duration, ink, edge, { pos: [0, -0.935, 0], size: 2.712, cycles: 1, fade: 0.522 }),
    ...column('ray', 0, 1.664, 0.382, 0.777),
    ...column('core', 0, 1.778, 0.091, 0.971),
    ...column('left', -0.47, 1.345, 0.116, 0.533),
    ...column('right', 0.47, 1.345, 0.116, 0.533),
    ...clockwork(
      'relic',
      ('vault_' + name) as keyof typeof treasury,
      duration,
      n,
      (u, a) => ({
        p: [drift * Math.sin(a), 0.153 + bob * Math.sin(2 * a), 0.094 * Math.cos(a)],
        spin: [pitch * Math.cos(a), yaw * Math.sin(a + 0.23), 7 * Math.cos(a * 2)],
      }),
      { smooth: true, gain: 1.176 },
    ),
    ...motePath(
      'filament',
      duration,
      31,
      (a) => radial(a * 2, 0.813 + 0.126 * Math.cos(a * 4), 0.137 + 0.715 * Math.sin(a * 3)),
      fade(edge, ink),
      0.223,
      0.434,
      'sky_sparkle',
      0.349,
    ),
  ];
}
