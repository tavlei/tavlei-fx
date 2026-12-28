import { expect, it } from 'vitest';
import { findEffects, loadCore } from '../src/core';

const core = loadCore();
const cases: [string, string[]][] = [
  [
    'aura/wings:fire',
    [
      'wings of fire',
      'fire wings',
      'flaming wings',
      'огненные крылья',
      'крылья огня',
      'крылья из огня',
      '火焰翅膀',
      '火翼',
      '炎の翼',
      '火の翼',
    ],
  ],
  [
    'vortex/black_hole:void',
    [
      'black hole',
      'gravitational singularity',
      'черная дыра',
      'чёрная дыра',
      'черную дыру',
      'чёрную дыру',
      '黑洞',
      'ブラックホール',
    ],
  ],
  [
    'nova/ring:ice',
    [
      'frost nova',
      'ice nova',
      'ring of ice',
      'ледяное кольцо',
      'морозная нова',
      'ледяная нова',
      '冰霜新星',
      '冰环',
      'フロストノヴァ',
      '氷の輪',
    ],
  ],
  [
    'shield/bubble:ice',
    ['ice shield', 'frost shield', 'ледяной щит', 'щит изо льда', '冰盾', '寒冰护盾', '氷の盾'],
  ],
  ['sky_strike/rockfall:earth', ['rock fall', 'камнепад', 'обвал камней', '落石', '山崩', '落石']],
  [
    'sky_strike/barrage:fire',
    [
      'rain of fire',
      'fire rain',
      'meteor shower',
      'огненный дождь',
      'дождь из метеоров',
      'метеоритный дождь',
      '火雨',
      '流星火雨',
      '火の雨',
      '流星雨',
    ],
  ],
  [
    'sky_strike/meteor:fire',
    ['falling fire meteor', 'огненный метеор', 'падение огненного метеорита', '火焰陨石', '炎の隕石'],
  ],
  ['environment_loop/waterfall:water', ['water cascade', 'водопад', 'каскад воды', '瀑布', '滝']],
  [
    'vortex/tornado:fire',
    ['fire tornado', 'tornado of fire', 'огненный торнадо', 'огненный смерч', '火焰龙卷风', '炎の竜巻'],
  ],
  ['aoe/firestorm:fire', ['storm of fire', 'огненная буря', '火焰风暴', '炎の嵐']],
  [
    'nova/pulse:ice',
    ['ice explosion', 'frost explosion', 'ледяной взрыв', 'взрыв льда', '冰霜爆发', '氷の爆発'],
  ],
  ['line_wave/wall:ice', ['wall of ice', 'ice wall', 'ледяная стена', 'стена льда', '冰墙', '氷の壁']],
];

it.each(cases)('puts an authored %s first in all four languages', (ref, queries) => {
  for (const q of queries) {
    const result = findEffects(core, q, { limit: 1 });
    const hit = result.hits[0]!;
    expect(hit, q).toBeDefined();
    expect(hit.id + ':' + hit.element, q).toBe(ref);
    expect(core.files.get(hit.id)?.get(hit.style), q).toContain(hit.element);
  }
});
