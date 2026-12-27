// A travelling spell is a sequence of independent, ground-tethered sections,
// launched down local +X. Use the same sample for mesh, underprint and splash.
import { part, flat, glow, paint, at, fade, sphere, stable, sprite, swell } from './layers';
import { stage, procession, solidify } from './summoning';
import { type Emitter, type Vec3 } from './fxir';
import { nib, inscription } from './channel';
import { cycle16 } from './rupture';

type Key = keyof typeof procession extends `march_${infer Name}` ? Name : never;
export type March = {
  x: number;
  z?: number;
  lean?: number;
  yaw?: number;
  roll?: number;
  size: number;
  hold?: number;
};
export function march(
  key: Key,
  period: number,
  hold: number,
  tone: string,
  glint: string,
  pattern: March[],
  mode: 'stone' | 'foam' | 'heat' | 'star' | 'petal' | 'bolt',
) {
  if (
    pattern.length < 3 ||
    period < 0.312 ||
    hold < 0.37 ||
    pattern.some((p) => !Number.isFinite(p.x) || p.size <= 0)
  )
    throw Error('Invalid terrain strike');
  const last = pattern.at(-1)!;
  const floor: Vec3 = [0.014, -0.839, 0];
  const points = pattern.map(({ x, z }) => [x, -0.827, z ?? 0] as Vec3);
  const through = pattern.flatMap(({ x, z = 0, lean = 0, yaw = -14, roll = 0, size, hold: wait }, i) => {
    const p: Vec3 = [x, -0.804, z];
    const t = stable(0.009 + ((period - 0.098) * i) / (pattern.length - 1));
    const span = wait ?? hold;
    const scale = stable(size);
    const ground =
      mode === 'foam'
        ? 'pit_splash'
        : mode === 'stone'
          ? 'pit_chipped'
          : mode === 'heat'
            ? 'pit_silt'
            : 'pit_star';
    const particle =
      mode === 'stone'
        ? 'rock_chips'
        : mode === 'petal'
          ? 'sky_petal'
          : mode === 'foam'
            ? 'season_pearl'
            : mode === 'heat'
              ? 'season_ash'
              : mode === 'bolt'
                ? 'season_crystal'
                : 'season_star';
    const fleck =
      mode === 'star' || mode === 'heat' ? glow(1.491, 3, sprite(particle)) : paint(sprite(particle), 2, 1.295);
    const spark = mode === 'bolt';
    return [
      ...stage('section_' + i, ('march_' + key) as keyof typeof procession, p, t, span, scale, {
        phase: 'travel',
        aim: true,
        hue: solidify('#ffffff', 0.063, 0.744),
        gain: 1.083,
        spin: [lean, yaw, roll],
        curve: [
          [0, 0.031],
          [0.207, 1.06],
          [0.339, 0.987],
          [0.731, 1],
          [1, 0.031],
        ],
      }),
      ...at(
        [x, -0.855, z],
        part({
          id: 'scar_' + i,
          phase: 'travel',
          anchor: 'source',
          aim: true,
          size: stable(0.545 + scale * 0.638),
          lifetime: span + 0.128,
          color: fade(tone, '#27182b'),
          render: flat(sprite(ground), -4),
        }),
        t,
      ),
      ...at(
        p,
        part({
          id: 'wake_' + i,
          phase: 'travel',
          anchor: 'source',
          aim: true,
          lifetime: [0.292, 0.645],
          count: spark ? 14 : 9,
          rotation: [-57, 58],
          shape: sphere(0.078),
          size: mode === 'foam' ? [0.086, 0.189] : [0.068, 0.164],
          speed: [0.289, 0.733],
          velocity: [0.293, spark ? 2.392 : 1.856, 0.048],
          gravity: mode === 'heat' ? 1.172 : 4.108,
          textureSheet:
            mode === 'stone' ? { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] } : cycle16(),
          color: fade(glint, tone),
          render: fleck,
        }),
        t + 0.038,
      ),
    ];
  });
  return [
    ...nib('spark', floor, 0.774, 0.479, swell(glint, tone), { aim: true, phase: 'anticipation' }),
    ...inscription('course', points, 0.087, period - 0.095, hold * 0.833, fade(glint, tone), {
      aim: true,
      phase: 'travel',
      texture: sprite('scribe_fiber'),
      order: -2,
    }),
    ...through,
    ...at(
      [last.x, -0.807, last.z ?? 0],
      part({
        id: 'breaking',
        anchor: 'source',
        aim: true,
        phase: 'impact',
        size: 1.733,
        lifetime: 0.516,
        color: fade(glint, tone),
        render: flat(sprite('pressure_lip'), -1, 1.331),
        sizeOverLifetime: [
          [0, 0.127],
          [0.261, 0.661],
          [1, 1],
        ],
      }),
    ),
    ...nib('head', [last.x, -0.318, last.z ?? 0], 0.934, 0.416, swell(glint, tone), {
      phase: 'impact',
      aim: true,
      texture: sprite('optic_lens'),
    }),
  ];
}
