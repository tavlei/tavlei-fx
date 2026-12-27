// Magnetic coils close at the barrel. The slug cuts twin lines across the gap, then punches a bright hole rimmed with electric arcs.
import { cel, bands, bloom, implode, glint, out, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, solid, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'magnet',
    phase: 'anticipation',
    map: 'coil_rotor',
    frames: 24,
    size: 1.188,
    lifetime: 0.573,
    sizeOverLifetime: implode,
  }),
  ...[-1, 1].map((s) =>
    cel({
      id: 'prime_' + (s + 1),
      phase: 'anticipation',
      map: 'coil_bolt',
      frames: 24,
      size: 0.812,
      rotation: s * 67,
      lifetime: 0.552,
      sizeOverLifetime: glint,
      velocity: [0, s * 0.46, 0],
      order: 2,
    }),
  ),
  part({
    id: 'slug',
    phase: 'travel',
    lifetime: 0.152,
    size: 0.363,
    space: 'local',
    color: solid('#fffabc'),
    render: paint('disc', 4),
  }),
  ...[-1, 1].map((s) =>
    part({
      id: 'rail_' + (s + 1),
      phase: 'travel',
      rate: 155,
      size: 0.164,
      lifetime: 0.49,
      velocity: [0, s * 0.577, 0],
      sizeOverLifetime: implode,
      color: bands([0, '#f0fffa'], [0.247, '#26ddf8'], [0.62, '#4b5bf8']),
      render: paint('disc', 2),
    }),
  ),
  part({
    id: 'pressure',
    phase: 'travel',
    rate: 68,
    size: 0.304,
    lifetime: 0.48,
    shape: sphere(0.012),
    speed: 0.417,
    sizeOverLifetime: out,
    color: fade('#88efff', '#6944e2', 0.61),
    render: paint('ring_hard'),
  }),
  flash('hole', 'impact', 1.39, 0.26, '#fff8bc'),
  ...ring(5, (a, i) =>
    at(
      [stable(0.489 * Math.cos(a)), stable(0.489 * Math.sin(a)), 0],
      cel({
        id: 'contact_' + i,
        phase: 'impact',
        map: 'coil_bolt',
        frames: 24,
        rotation: i * 72,
        size: 0.953,
        lifetime: 0.392 + (i % 2) * 0.19,
        sizeOverLifetime: bloom,
      }),
    ),
  ),
  part({
    id: 'corona',
    phase: 'impact',
    lifetime: 0.621,
    size: 1.644,
    color: ink('#367bd0'),
    sizeOverLifetime: out,
    render: paint('ring_hard', 1),
  }),
];
export default defineEffect({
  id: 'beam/railgun',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 71,
  duration: 1.41,
  phases: phases(['anticipation', 0.52], ['travel', 0.67], ['impact', 0.91], ['dissipation', 1.41]),
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
