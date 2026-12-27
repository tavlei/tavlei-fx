// A field of shrinking induction rings pulls loose grit and sparks back toward a nickel-blue pole.
import { aperture } from '../../../spec/src/voltage';
import { thread, inks, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  drift,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  stable,
  ring,
  colors,
} from '../../../spec/src/layers';
const ray = { phase: 'hold', aim: true } as const;
const field = fade('#89bcff', '#4466d7'),
  star = fade('#d2fcff', '#7791ff'),
  origin: Vec3 = [0, 0, 0];
const torus: Emitter['render'] = {
  ...glow(1.36, 3, 'disc'),
  mode: 'mesh',
  mesh: { procedural: 'ring', inner: 0.628, outer: 0.669, segments: 48 },
  cull: 'none',
};
const emitters: Emitter[] = [
  ...haze('hull', [0.067, 0, -0.032], 1.58, 1.93, { ...ray, tint: '#243857' }),
  ...haze('rim', [1.647, 0, -0.073], 1.441, 1.69, { ...ray, tint: '#1d304a', turn: 83 }),
  aperture('motor', 'anticipation', 0.01, 1.189, 0.618, star, 'source'),
  ...ring(10, (angle, i) => {
    const e: Vec3 = [2.03, stable(0.697 * Math.cos(angle)), stable(0.697 * Math.sin(angle))];
    return [
      ...inscription('field_' + i, [origin, e], 0.068, 0, 1.69, fade('#409fff', '#454ae2', 0.71), {
        ...ray,
        texture: sprite('scribe_fiber'),
      }),
      ...thread('wake_' + i, e, origin, 0.027, 0.815, field, {
        ...ray,
        time: i * 0.088,
        spread: 0.134,
        count: 9,
        wander: 0.16,
        stretch: 0.057,
      }),
    ];
  }),
  ...Array.from({ length: 6 }, (_, i) =>
    at(
      [2, 0.009, 0.01],
      part({
        id: 'hoop_' + i,
        ...ray,
        anchor: 'source',
        size: 1.02,
        lifetime: 0.817,
        color: field,
        velocity: [-2.43, 0, 0],
        rotation3d: [0, 0, 80],
        sizeOverLifetime: [
          [0, 1],
          [1, 0.117],
        ],
        render: torus,
      }),
      i * 0.186,
    ),
  ).flat(),
  ...at(
    [1.904, 0, 0],
    part({
      id: 'grit',
      ...ray,
      anchor: 'source',
      size: [0.044, 0.113],
      shape: sphere(0.564),
      velocity: [-1.774, 0, 0],
      noise: drift(0.27),
      count: 31,
      lifetime: [0.516, 1.074],
      rotation: [0, 358],
      textureSheet: chips,
      color: star,
      render: paint(sprite('facet_chips'), 3, 1.31),
    }),
    0.286,
  ),
  part({
    id: 'collect',
    phase: 'hold',
    anchor: 'source',
    size: 1.09,
    lifetime: 1.89,
    color: swell('#477ff3', '#2033d8'),
    render: glow(1.23, 2),
  }),
  part({
    id: 'fieldstar',
    phase: 'hold',
    anchor: 'source',
    size: 1.23,
    lifetime: 1.81,
    color: star,
    render: glow(1.44, 4, sprite('pit_star')),
  }),
  part({
    id: 'shut',
    phase: 'dissipation',
    anchor: 'source',
    count: 37,
    shape: sphere(0.13),
    size: [0.012, 0.049],
    lifetime: [0.142, 0.433],
    speed: [0.61, 1.72],
    color: star,
    render: streak(0.071, 4, 1.59),
  }),
];
export default defineEffect({
  id: 'beam/tractor',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 79,
  duration: 2.48,
  phases: phases(['anticipation', 0.24], ['hold', 1.969], ['dissipation', 2.48]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    wind: inks(emitters, {
      motor: fade('#f6fff4', '#52bb9c'),
      field: fade('#7de9cd', '#3baf8c', 0.68),
      wake: fade('#7bdfd8', '#6ea285'),
      hoop: fade('#96efe3', '#299b89'),
      grit: fade('#edfff4', '#569573'),
      collect: swell('#43b6a7', '#36716e'),
      fieldstar: fade('#ecffec', '#99ebe7'),
      shut: fade('#e4ffef', '#6ac097'),
    }),
  }),
  emitters,
});
