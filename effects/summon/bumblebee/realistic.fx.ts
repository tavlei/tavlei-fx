// A bumblebee hovers in a figure eight, scattering grains of pollen from its feet. A six-sided light mark follows the turns.
import { thread, nib, haze } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { companion, calling } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const ink = '#f6941f',
  fire = '#fff588';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'sign_range', 2.593, 0.451),

  ...ring(6, (a, i) =>
    thread('nectar_' + i, radial(a, 1.12, 0.207), [0, 0.621, 0], 0.089, 0.405, light, {
      rise: 0.211,
      count: 7,
      spread: 0.063,
    }),
  ),
  ...companion('bee', 'honey_keeper', (u, a) => ({
    p: [0.642 * Math.sin(a), 0.951 + 0.393 * Math.sin(2 * a) + 0.038 * Math.sin(7 * a), 0.278 * Math.cos(a)],
    rot: [5, -39 * Math.cos(a), 12 * Math.sin(3 * a)],
    size: 0.837,
  })),
  ...ring(17, (a, i) =>
    shimmer(
      'pollen_' + i,
      'release',
      [0.642 * Math.sin(a), 0.819 + 0.393 * Math.sin(a * 2), 0.217 * Math.cos(a)],
      0.093,
      8,
      0.391,
      0.121,
      light,
      0.088 * i,
      -0.274,
      'pit_star',
    ),
  ),
  ...ring(6, (a, i) =>
    nib(
      'cell_' + i,
      [1.094 * Math.cos(a), 0.986 + 0.919 * Math.sin(a), -0.317],
      0.431,
      0.725,
      swell('#fff6a3', '#f99e27'),
      { phase: 'release', time: 0.087 * i + 0.213, texture: sprite('optic_guard'), order: 0 },
    ),
  ),
  ...haze('shadow', [0, 1.12, -0.332], 3.427, 1.486, {
    tint: '#543235',
    time: 0.127,
    phase: 'release',
    gain: 0.947,
    order: -3,
  }),
];
export default defineEffect({
  id: 'summon/bumblebee',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.377,
  phases: phases(['anticipation', 0.451], ['release', 1.834], ['dissipation', 2.377]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
