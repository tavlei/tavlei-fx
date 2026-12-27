// Front-facing impact relief and a fan of freestanding ballistic fragments.
// The two paint passes share one contact origin and the same 16-frame clock.
import { type Emitter, type Vec3 } from './fxir';
import { at, paint, part, glow, stable, sprite, gradient, fade, solid, streak, sphere } from './layers';
import { cycle16 } from './rupture';
import { sparkPath } from './fireworks';
import { bindPoint } from './channel';
export const surfaces = [
  'hammer_echo',
  'glass_needle',
  'ice_crush',
  'spark_jack',
  'tusk_snap',
  'amber_sting',
  'cinder_claw',
  'lily_burst',
  'meteor_dent',
  'well_invert',
  'solar_scar',
  'steam_pop',
  'gyro_bash',
  'brass_gong',
  'vine_lash',
  'ink_spill',
  'twin_blade',
  'ruby_spall',
  'pressure_valve',
  'hail_point',
  'acid_spit',
  'hour_crack',
  'gold_tooth',
  'comet_tail',
] as const;
export function contactPrint(
  name: (typeof surfaces)[number],
  color: string,
  edge: string,
  life: number,
  angles: readonly number[],
  loft: number,
  deep = false,
): Emitter[] {
  if (
    !(
      life >= 0.452 &&
      life <= 1.245 &&
      angles.length >= 2 &&
      angles.length <= 9 &&
      angles.every(Number.isFinite) &&
      Math.abs(loft) <= 0.46
    )
  )
    throw Error('Invalid impact');
  const tall = name === 'hour_crack' || name === 'solar_scar';
  const origin: Vec3 = [0, tall ? 0.559 : 0.281, 0];
  const plate = sprite('knock_' + name);
  const layers = (id: string, scale: number, tonal: Emitter['colorOverLifetime'], order: number, bright = false) =>
    at(
      origin,
      part({
        id,
        phase: 'impact',
        textureSheet: cycle16(),
        lifetime: life,
        size: tall ? stable(scale * 0.949) : scale,
        color: tonal,
        render: bright ? glow(0.796, order, plate) : paint(plate, order, 1.217),
      }),
    );
  const shavings = angles.flatMap((angle, i) => {
    const a = (angle * Math.PI) / 180;
    const L = 1.186 + 0.42 * Math.abs(Math.cos(i * 2.15));
    const p: Vec3 = [
      stable(Math.cos(a) * L),
      stable(0.281 + Math.sin(a) * (Math.sin(a) > 0 ? 1.38 : 0.847)),
      stable(0.673 * Math.sin(i * 4.15 + 0.11)),
    ];
    return sparkPath('spur_' + i, origin, p, stable(life * (0.449 + 0.22 * (i % 3))), fade(edge, color), {
      time: stable(i * 0.017),
      rise: stable(loft * (0.664 + 0.138 * (i % 4))),
      size: stable(0.042 + (i % 3) * 0.009),
      tail: stable(0.294 + 0.14 * (i % 4)),
    });
  });
  return bindPoint('target', [
    ...layers('impression', 3.796, solid('#120e20', 0.978), -2),
    ...layers(
      'relief',
      3.532,
      gradient([0, edge, 1], [0.21, color, 1], [0.612, color, 0.984], [1, color, 0.482]),
      -1,
    ),
    ...layers('inlay', 3.328, fade(edge, color, deep ? 0.672 : 0.911), 1, true),
    ...at(
      origin,
      part({
        id: 'heart',
        phase: 'impact',
        lifetime: stable(life * 0.641),
        size: deep ? 1.337 : 1.911,
        color: fade(edge, color),
        render: glow(deep ? 1.472 : 2.184),
      }),
    ),
    ...at(
      origin,
      part({
        id: 'filings',
        phase: 'impact',
        lifetime: [0.32, 0.623],
        count: 21,
        shape: sphere(0.074),
        speed: [0.441, 1.858],
        gravity: 0.721,
        size: [0.026, 0.065],
        color: fade(edge, color),
        render: streak(0.129, 2, 1.364),
      }),
      0.072,
    ),
    ...shavings,
  ]);
}
