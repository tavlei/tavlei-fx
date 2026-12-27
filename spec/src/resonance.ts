// A wave crosses the floor while its rim flecks follow true ballistic arcs.
import type { Emitter } from './fxir';
import {
  part,
  at,
  ring,
  radial,
  sphere,
  bounce,
  stable,
  paint,
  sprite,
  glow,
  swell,
  fade,
  gradient,
} from './layers';
import { bindPoint } from './channel';
import { sparkPath } from './fireworks';
import { cycle16 } from './rupture';
import { decal } from './wayfinding';
export const resonators = [
  'feather_crown',
  'tidal_eye',
  'sunflower_field',
  'gravity_wells',
  'kiln_splash',
  'frost_dial',
  'clock_skip',
  'broken_tiles',
  'iron_maw',
  'bell_echo',
  'cinder_wheel',
  'meteor_glass',
  'moon_sickle',
  'plague_cells',
  'blood_sun',
  'lotus_eclipse',
  'resin_fissure',
  'fan_blades',
  'bolt_surge',
  'turbine_lock',
  'wild_rose',
  'kaleidoscope',
  'brine_foam',
  'toxic_spokes',
] as const;
export function resonance(
  key: (typeof resonators)[number],
  tint: readonly [string, string, string],
  n: number,
  lift: number,
  turn: number,
  windup: number,
  span: number,
  reach = 1,
): Emitter[] {
  if (
    !Number.isInteger(n) ||
    n < 4 ||
    n > 24 ||
    !Number.isFinite(reach) ||
    reach <= 0 ||
    span < 0.7 ||
    lift < 0 ||
    lift > 1.3 ||
    windup < 0.1
  )
    throw Error('Invalid crest');
  const [light, ink, soot] = tint,
    texture = 'nova_' + key;
  const ringTime = stable(span * 0.894);
  const mask = {
    sheet: cycle16(),
    turn: turn * 72,
    scale: [
      [0, 0.12],
      [0.213, 0.587],
      [0.487, 0.871],
      [0.691, 0.975],
      [1, 1],
    ] as [number, number][],
  };
  return bindPoint('target', [
    part({
      id: 'seed',
      phase: 'anticipation',
      lifetime: windup,
      size: 0.885,
      color: swell(light, ink),
      sizeOverLifetime: [
        [0, 0.407],
        [0.42, 1],
        [1, 0.043],
      ],
      render: glow(1.416, 2, sprite('sky_sparkle')),
    }),
    ...ring(6, (a, i) =>
      sparkPath('draw_' + i, radial(a, 1.087, 0.081), [0, 0.11, 0], stable(windup - 0.049), fade(ink, light), {
        phase: 'anticipation',
        rise: 0.117 + lift * 0.13,
        tail: 0.452,
        size: 0.047,
      }),
    ),
    decal(
      'char',
      'impact',
      texture,
      3.746 * reach,
      ringTime,
      gradient([0, soot, 0.95], [0.657, soot, 0.9], [1, soot, 0]),
      -4,
      { ...mask, gain: 0.51 },
    ),
    decal(
      'fire',
      'impact',
      texture,
      3.614 * reach,
      ringTime,
      gradient([0, light, 1], [0.255, light, 0.981], [0.569, ink, 0.982], [0.83, soot, 0.87], [1, soot, 0]),
      -3,
      { ...mask, gain: 1.418 },
    ),
    ...at(
      [0, 0.058, 0],
      part({
        id: 'core',
        phase: 'impact',
        lifetime: 0.39,
        size: 1.549,
        color: fade(light, ink),
        render: glow(1.93, 4, sprite('optic_lens')),
      }),
    ),
    part({
      id: 'fallout',
      phase: 'impact',
      count: n * 2,
      lifetime: [0.235, span * 0.971],
      shape: sphere(0.138),
      size: [0.019, 0.053],
      speed: [0.41, 1.342],
      velocity: [0, 1.066 + lift * 0.341, 0],
      gravity: 3.249,
      collision: { ...bounce, bounce: 0.218, dampen: 0.633 },
      color: fade(ink, soot),
      render: paint('disc', 2, 1.341),
    }),
    ...ring(
      n,
      (a, i) => {
        const u = 0.5 + 0.5 * Math.sin(7 * a + 0.521);
        return sparkPath(
          'ray_' + i,
          radial(a, 0.153, 0.073),
          radial(a + turn * 0.383, (1.354 + 0.393 * u) * reach, 0.03),
          stable(span * (0.519 + 0.248 * u)),
          gradient([0, light, 1], [0.453, ink, 0.981], [0.871, ink, 0.71], [1, soot, 0]),
          {
            rise: 0.111 + lift * (0.569 + 0.428 * u),
            time: stable(0.176 * span * (1 - u)),
            size: 0.051 + 0.031 * u,
            tail: 0.619,
            noise: 0.028,
          },
        );
      },
      turn * 0.059,
    ),
  ]);
}
