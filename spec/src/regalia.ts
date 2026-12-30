// Shapes sit behind the recipient. All moving pivots complete an integer
// number of turns per loop, or return to rest on a periodic curve.
import type { Emitter, Vec3 } from './fxir';
import { radial, fade } from './layers';
import { clockwork } from './machinery';
import { regalia } from './summoning';
import { sealFace, motePath, patterns } from './seals';
type Name = keyof typeof regalia extends `mantle_${infer T}` ? T : never;
type Motion = 'wheel' | 'reverse' | 'breath' | 'rise' | 'sway';
export function regaliaPose(motion: Motion, angle: number, u: number, tilt: number) {
  const { sin, cos } = Math;
  const wheel = motion === 'wheel' || motion === 'reverse';
  const spin: Vec3 = wheel
    ? [tilt * sin(angle), tilt * cos(angle), 360 * u * (motion === 'reverse' ? -1 : 1)]
    : motion === 'rise'
      ? [tilt * 0.34 * cos(angle), tilt * sin(angle), 0]
      : motion === 'sway'
        ? [0, tilt * sin(angle), 8 * cos(angle)]
        : [tilt * sin(angle), tilt * 0.62 * cos(angle), 3 * sin(2 * angle)];
  const lift = motion === 'rise' ? 0.209 : motion === 'breath' ? 0.093 : 0.061;
  const p: Vec3 = [0, 0.237 + sin(angle) * lift, -0.346];
  return { p, spin, size: motion === 'breath' ? 0.952 + 0.117 * sin(angle) : 1 };
}
export function regaliaAura(
  key: Name,
  motion: Motion,
  sign: (typeof patterns)[number],
  duration: number,
  tilt: number,
  ink: string,
  light: string,
  diameter: number,
): Emitter[] {
  if (tilt > 36 || tilt < 0 || diameter <= 0) throw Error('Invalid regalia pose');
  const steps = Math.round(20 * duration);
  return [
    ...sealFace(sign, duration, ink, light, { size: diameter, pos: [0, -0.93, 0], cycles: 1, fade: 0.414 }),
    ...clockwork(
      'mantle',
      ('mantle_' + key) as keyof typeof regalia,
      duration,
      steps,
      (u, a) => regaliaPose(motion, a, u, tilt),
      { gain: 1.071, smooth: true },
    ),
    ...motePath(
      'crest',
      duration,
      24,
      (a) => radial(a, 1.277, 0.238 + 0.561 * Math.sin(3 * a)),
      fade(light, ink),
      0.196,
      0.721,
      'sky_sparkle',
      0.344,
    ),
  ];
}
