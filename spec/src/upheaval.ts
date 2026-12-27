// One ground contact for the warning, the expanding solid and its imprint.
// The last tenth retracts the mesh into the point where it entered.
import { type Emitter } from './fxir';
import { part, at, ring, radial, swell, fade, glow, solid, stable } from './layers';
import { upheaval, solidify, stage } from './summoning';
import { decal } from './wayfinding';
import { type patterns } from './seals';
import { front, cycle16 } from './rupture';
import { stamp } from './debris';
import { bindPoint } from './channel';
type Core = keyof typeof upheaval extends `rise_${infer Name}` ? Name : never;
export function burstCore(
  key: Core,
  sign: (typeof patterns)[number],
  print: 'chipped' | 'grain' | 'silt' | 'metal' | 'star' | 'splash' | 'thread',
  ink: string,
  fire: string,
  warning: number,
  life: number,
  yaw: number,
  scale: number,
  peak: number,
): Emitter[] {
  if (warning < 0.14 || life < 0.69 || peak < 0.097 || peak > 0.342 || scale <= 0) throw Error('Invalid eruption');
  const run = { sheet: cycle16(), turn: yaw };
  return bindPoint('target', [
    decal('cut', 'telegraph', 'seal_' + sign, 3.041, warning, solid('#161523', 0.835), -6, run),
    decal('sigil', 'telegraph', 'seal_' + sign, 2.917, warning, swell(ink, fire), -5, { ...run, gain: 1.51 }),
    stamp('imprint', 'pit_' + print, 2.867, swell(ink, '#241d31', 0.94), life + 0.39, 0, -4),
    front('wave', 3.318, Math.min(0.819, life * 0.59), fade(fire, ink), 0.018),
    ...stage('core', ('rise_' + key) as keyof typeof upheaval, [0, 0.006, 0], 0.016, life, scale, {
      phase: 'impact',
      anchor: 'target',
      spin: [0, yaw, 0],
      gain: 1.133,
      hue: solidify('#ffffff', 0.051, 0.807),
      curve: [
        [0, 0.019],
        [peak, 1.068],
        [peak + 0.107, 1],
        [0.746, 0.983],
        [0.881, 0.792],
        [1, 0.014],
      ],
    }),
  ]);
}

// A timed train of flashes travels between independent positions around the rim.
export function rimLights(
  n: number,
  r: number,
  h: number,
  ink: string,
  fire: string,
  span: number,
  skew = 0,
): Emitter[] {
  if (!Number.isInteger(n) || n < 3 || n > 28 || r <= 0 || span <= 0) throw Error('Invalid light train');
  return ring(n, (a, i) =>
    at(
      radial(a, r, h),
      part({
        id: 'light_' + i,
        phase: 'impact',
        lifetime: stable((span * 2.382) / n + 0.193),
        size: [0.207, 0.443],
        color: swell(fire, ink, 0.881),
        velocity: radial(a + skew, 0.287, 0.352),
        render: glow(1.577),
      }),
      stable(0.018 + (i * span) / n),
    ),
  );
}
