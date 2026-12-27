// A faceted spinning shard leaves a pair of coloured tails and explodes into a prism fan on arrival.
import { cel, bands, pop, implode, glint, out, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, streak, phases, part, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'ignite',
    phase: 'anticipation',
    size: 0.44,
    lifetime: 0.164,
    sizeOverLifetime: pop,
    color: solid('#fbbe61'),
    render: paint('star', 1),
  }),
  cel({
    id: 'gem',
    phase: 'travel',
    map: 'astro_shard',
    frames: 24,
    size: 0.74,
    space: 'local',
    lifetime: 0.75,
    order: 3,
  }),
  ...[-1, 1].map((s) =>
    part({
      id: 'tail_' + (s + 1),
      phase: 'travel',
      size: 0.2,
      rate: 48,
      lifetime: 0.34,
      color: bands([0, s === 1 ? '#ffab5d' : '#72edff'], [0.65, s === 1 ? '#d24499' : '#3658ae']),
      sizeOverLifetime: implode,
      velocity: [-0.14, s * 0.44, 0],
      render: paint('disc', 0),
    }),
  ),
  part({
    id: 'glints',
    phase: 'travel',
    shape: sphere(0.21),
    speed: 0.23,
    lifetime: 0.4,
    size: [0.044, 0.107],
    rate: 20,
    color: ink('#faf2c3'),
    sizeOverLifetime: glint,
    render: paint('star', 2),
  }),
  flash('contact', 'impact', 0.94, 0.16, '#fffbab'),
  ...ring(8, (a, i) => [
    part({
      id: 'fan_' + i,
      phase: 'impact',
      size: 0.12,
      lifetime: 0.48,
      velocity: [stable(1.62 * Math.cos(a)), stable(1.76 * Math.sin(a) + 0.51), 0.22],
      gravity: 1.61,
      color: bands([0, '#fffbe4'], [0.24, ['#fba85b', '#4ee7dc', '#9467fe'][i % 3]!]),
      sizeOverLifetime: implode,
      render: streak(0.116, 1, 1, 'streak'),
    }),
  ]),
  part({
    id: 'chime',
    phase: 'impact',
    time: 0.15,
    lifetime: 0.46,
    size: 0.85,
    color: ink('#7f60ed'),
    sizeOverLifetime: out,
    render: paint('ring_hard'),
  }),
];
export default defineEffect({
  id: 'projectile/comet_shard',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 68,
  duration: 1.65,
  phases: phases(['anticipation', 0.15], ['travel', 0.89], ['impact', 1.18], ['dissipation', 1.65]),
  motion: { kind: 'arc', height: 0.42 },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
