// Collectibles use a persistent display, a loose orbit of gameplay cues
// and an independent proc. Replaying the proc leaves the display moving.
import type { Emitter } from './fxir';
import { keepsakes } from './summoning';
import { clockwork } from './machinery';
import { pickupLight, rays } from './rewards';
import { pulseTone } from './conditions';
import { nib } from './channel';
import { part, at, glow, paint, fade, swell, sprite, sphere, drift, chips, bounce } from './layers';

type Treasure = keyof typeof keepsakes extends `loot_${infer Name}` ? Name : never;
type Pose = {
  lean?: number;
  pan?: number;
  roll?: number;
  bob?: number;
  yaw?: number;
  spins?: number;
  pitch?: number;
  scale?: number;
  z?: number;
};
export function present(name: Treasure, period: number, ink: string, fire: string, options: Pose = {}): Emitter[] {
  const { lean = 7, pan = 22, roll = 6, bob = 0.122, yaw = -13, spins = 0, pitch = 6, scale = 1.091 } = options;
  if (!Number.isInteger(spins) || Math.abs(spins) > 2 || bob < 0 || bob > 0.37) throw Error('Pickup motion');
  const model = ('loot_' + name) as keyof typeof keepsakes;
  const steps = Math.round(period * 15);
  return [
    ...pickupLight(period, 1.922, pulseTone(ink, fire, 0.691, 0.909), !!options.spins),
    ...clockwork(
      'token',
      model,
      period,
      steps,
      (t, a) => ({
        p: [0, 0.116 + bob * Math.sin(a), options.z ?? 0],
        size: scale,
        spin: [
          lean + pitch * Math.cos(a),
          yaw + pan * Math.sin(a) + 360 * t * spins,
          roll + 4.3 * Math.sin(2 * a),
        ],
      }),
      { smooth: true, gain: 1.135 },
    ),
    ...at(
      [0, 0.169, -0.324],
      part({
        id: 'shroud',
        phase: 'loop',
        lifetime: period,
        size: 2.19,
        color: pulseTone(ink, fire, 0.266, 0.479),
        render: glow(0.973, -1),
      }),
    ),
    ...nib('gleam', [0.297, 0.343, 0.401], 0.488, 0.72, fade(fire, ink), {
      phase: 'loop',
      time: period * 0.21,
      texture: sprite('sky_sparkle'),
    }),
    part({
      id: 'dust',
      phase: 'loop',
      shape: sphere(0.699),
      lifetime: [0.421, 1.097],
      rate: 9,
      count: 4,
      velocity: [0.043, 0.421, 0.048],
      noise: drift(0.266),
      size: [0.041, 0.098],
      color: swell(fire, ink),
      render: glow(1.689, 1),
    }),
  ];
}
type Mode = 'stars' | 'leaves' | 'crystals' | 'bubbles' | 'snow' | 'coins' | 'cinders' | 'mist';
const paintSet = {
  stars: 'pit_star',
  leaves: 'leaf_torn',
  crystals: 'facet_chips',
  bubbles: 'zone_bubble',
  snow: 'snow_flake',
  coins: 'rock_chips',
  cinders: 'spring_glint',
  mist: 'lens_drop',
} as const;
export function collect(mode: Mode, ink: string, fire: string, keys: number, swing = 0): Emitter[] {
  const mask = sprite(paintSet[mode]),
    shatter = mode === 'crystals' || mode === 'coins',
    weightless = mode === 'mist' || mode === 'bubbles';
  return [
    ...rays('spokes', 'proc', [0, 0.137, 0.056], keys, 1.291, 0.093, 0.431, fade(fire, ink), 0.014, swing),
    part({
      id: 'flash',
      anchor: 'source',
      phase: 'proc',
      lifetime: 0.294,
      count: 1,
      size: 1.573,
      rotation: swing * 47,
      color: fade(fire, ink),
      render: glow(1.773, 4, sprite('optic_lens')),
    }),
    ...at(
      [0, 0.186, 0.116],
      part({
        id: 'pickup',
        phase: 'proc',
        anchor: 'source',
        count: 34,
        size: shatter ? [0.077, 0.231] : [0.061, 0.197],
        lifetime: [0.421, 1.087],
        shape: sphere(0.229),
        rotation: [-135, 154],
        velocity: [0.026, weightless ? 0.802 : 1.146, 0.036],
        speed: weightless ? [0.146, 1.167] : [0.514, 1.658],
        gravity: weightless ? 0.569 : shatter ? 5.619 : 2.879,
        noise: drift(0.157),
        color: fade(fire, ink),
        ...(shatter ? { textureSheet: chips, collision: bounce } : {}),
        render: mode === 'stars' || mode === 'cinders' ? glow(1.598, 4, mask) : paint(mask, 4, 1.487),
      }),
      0.059,
    ),
  ];
}
