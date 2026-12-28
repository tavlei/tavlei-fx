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
  [
    'projectile/orb:fire',
    ['Shoot a ball of fire at the enemy', 'шар огня летит из руки к врагу', '发射火球', '火の玉を撃つ'],
  ],
  ['aura/wings:fire', ['burning wings', 'горящие крылья', '燃烧的翅膀', '燃える翼']],
  [
    'muzzle/gun:physical',
    [
      'muzzle flash',
      'a flash at the gun barrel',
      'вспышка выстрела',
      'вспышка из дула',
      '枪口火焰',
      'マズルフラッシュ',
    ],
  ],
  [
    'muzzle/rifle:physical',
    ['rifle muzzle flash', 'вспышка выстрела из винтовки', '步枪枪口火焰', 'ライフルの発射炎'],
  ],
  [
    'sky_strike/lightning_strike:lightning',
    ['a bolt of lightning from the sky', 'удар молнии с неба', '闪电从天而降', '落雷攻撃'],
  ],
  [
    'chain/lightning:lightning',
    ['cast a bolt of chain lightning', 'цепная молния между врагами', '连锁闪电', 'チェーンライトニング'],
  ],
  [
    'status/freeze:ice',
    [
      'freeze the enemy for three seconds',
      'заморозь врага на три секунды',
      'сковываем врага льдом',
      '冻结敌人',
      '敵を凍らせる',
    ],
  ],
  [
    'muzzle/pistol:physical',
    ['pistol muzzle flash', 'выстрел из пистолета', '手枪枪口火焰', 'ピストルの発射炎'],
  ],
  ['aoe/blizzard:ice', ['blizzard', 'blizzard spell', 'заклинание метели', '暴风雪术', '吹雪の魔法']],
  ['line_wave/frost_path:ice', ['an ice trail on the ground', 'ледяная дорожка', '冰霜路径', '氷の道']],
  ['weather/snow:ice', ['snowstorm', 'летящие снежинки', 'снежная буря', 'метель', '暴风雪', '吹雪']],
  [
    'splash/dive:water',
    ['player dives into water', 'всплеск при падении в воду', '跳进水里', '水に飛び込む'],
  ],
  ['splash/splash:water', ['splash of water', 'всплеск воды', '水花飞溅', '水しぶき']],
  [
    'weapon_trail/ribbon:fire',
    ['flaming sword trail', 'огненный след за мечом', '火焰剑拖尾', '炎の剣の軌跡'],
  ],
  ['weapon_trail/ribbon:ice', ['ice sword trail', 'ледяной след от меча', '冰剑拖尾', '氷の剣の軌跡']],
  [
    'impact_surface/stone:physical',
    ['stone debris from hitting the ground', 'осколки камня', '碎石飞溅', '石の破片'],
  ],
  ['impact/spark:physical', ['shower of sparks', 'искры от удара мечом', '火星四溅', '火花が散る']],
  ['splash/splatter:blood', ['blood hit', 'брызги крови', '血液飞溅', '血しぶき']],
  ['shield/bubble:arcane', ['magic shield', 'магический щит', '魔法护盾', '魔法の盾']],
  ['heal/ring:holy', ['holy healing aura', 'священная аура лечения', '神圣治疗光环', '聖なる回復のオーラ']],
];

it('distinguishes a request to leave a trail from falling leaves', () => {
  expect(findEffects(core, 'leave a smoke trail', { limit: 1 }).hits[0]?.id).toBe('weapon_trail/smoke_trail');
  expect(findEffects(core, 'falling leaves', { limit: 1 }).hits[0]?.id).toBe('weather/leaves');
  expect(findEffects(core, 'leave', { limit: 1 }).hits).toHaveLength(0);
});

it.each(cases)('puts an authored %s first in all four languages', (ref, queries) => {
  for (const q of queries) {
    const result = findEffects(core, q, { limit: 1 });
    const hit = result.hits[0]!;
    expect(hit, q).toBeDefined();
    expect(hit.id + ':' + hit.element, q).toBe(ref);
    expect(core.files.get(hit.id)?.get(hit.style), q).toContain(hit.element);
  }
});
