// A board shorts twice at different contacts. Hot solder skips under the second discharge while the point of impact vents smoke.
import { streamers, filings, ozone, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, clip, sheet, fade, paint, glow, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'smear',
    phase: 'impact',
    size: 1.12,
    lifetime: 2.31,
    color: fade('#352a24', '#211d1a'),
    render: flat(sprite('zone_mine_scorch'), -3),
  }),
  part({
    id: 'burn',
    phase: 'impact',
    lifetime: 0.68,
    size: 0.53,
    color: fade('#fff3b2', '#ff431c'),
    render: glow(1.64, 1, sprite('contact_burst')),
  }),
  aperture('glare', 'impact', 0, 1.4, 0.23, fade('#ffecd9', '#ffd363')),
  ...at([0.04, 0.07, 0.02], filings('solder', 'impact', 24, 1.84, [0.11, 2.16, 0], 0.94)),
  ...at([0.32, 0.06, 0.04], filings('spatter', 'impact', 15, 1.38, [-0.36, 1.86, 0.05], 0.75), 0.19),
  ...streamers('arc', 'impact', [0.02, 0.065, 0.04], [0.37, 0.39, 0.03], 0, 0.31, 0.23),
  ...streamers('return', 'impact', [0.37, 0.39, 0.03], [0.33, 0.03, 0.02], 0.019, 0.27, 0.19, 'target', 1),
  ...at(
    [0.21, 0.29, 0],
    part({
      id: 'pop',
      phase: 'impact',
      lifetime: 0.41,
      size: 1.33,
      color: fade('#ffffff'),
      textureSheet: sheet,
      render: paint(clip('electric_arc_a_s702'), 1, 1.3),
    }),
    0.146,
  ),
  ...at([0.11, 0.11, 0], ozone('flux', 'impact'), 0.14),
];
export default defineEffect({
  id: 'impact_surface/electronics',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 75,
  duration: 2.43,
  phases: phases(['impact', 0.41], ['linger', 1.2], ['dissipation', 2.43]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    lightning: {
      solder: fade('#f4fcff', '#63b7ff'),
      burn: fade('#c4deff', '#263955'),
      glare: fade('#ddffff', '#2778ff'),
      smear: fade('#344064', '#19263c'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
