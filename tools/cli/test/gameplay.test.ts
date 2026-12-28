import { expect, it } from 'vitest';
import { publicIndex, readIndexData } from '../../../spec/src/search/browser';
import { searchEffects } from '../../../spec/src/search/phrases';
import { loadCore, lookup } from '../src/core';

const core = loadCore();
const browser = readIndexData(JSON.parse(JSON.stringify(publicIndex(core.index))));
const cases: [string, string[]][] = [
  ['explosion/barrel:fire', ['Blow up the barrel', 'Сделай взрыв бочки', '引爆这个油桶', '樽が爆発する']],
  [
    'environment_loop/chimney_smoke:neutral',
    ['Smoke floats from a tall chimney', 'Дым из трубы дома', '烟囱里飘出白烟', '煙突から黒い煙'],
  ],
  [
    'heal/bloom:nature',
    ['Green crosses above the player', 'Зелёные плюсики при лечении', '绿色的治疗十字', '緑色の十字が上がる'],
  ],
  [
    'world_ui/quest_marker',
    ['Mark an NPC with a quest', 'Метка нового задания', '任务提示图标', 'クエストの目印'],
  ],
  ['status/freeze:ice', ['Freeze the target', 'Враг покрывается льдом', '把怪物冻住', '敵を氷漬けにする']],
  ['movement/wading:water', ['Run through a puddle', 'Бежит по лужам', '踩水花', '浅瀬を走る']],
  ['pickup/coin:neutral', ['Pick up a gold coin', 'Игрок подбирает монету', '捡一枚金币', '金貨を拾う']],
  ['weather/petals:nature', ['Blossoms drift down', 'Летят розовые лепестки', '樱花随风飘落', '桜吹雪']],
  [
    'dash/afterimage',
    ['Ghost copies on a dodge', 'Во время рывка остаются копии героя', '闪避留下的残影', 'ダッシュの残像'],
  ],
  [
    'chain/lightning:lightning',
    ['Lightning jumps between enemies', 'Молния прыгает по врагам', '闪电在目标间弹跳', '雷が敵に連鎖する'],
  ],
  [
    'impact_surface/glass:physical',
    ['Glass shatters', 'Осколки оконного стекла', '打碎玻璃', '砕けたガラス'],
  ],
  [
    'impact_surface/metal:physical',
    ['A bullet hits a metal wall', 'Искры от удара о металл', '子弹撞击金属', '金属に弾丸が当たる'],
  ],
  ['nova/ring:ice', ['ring of ice', 'При приземлении от ног расходится кольцо льда', '冰霜环', '氷のリング']],
];

it.each(cases)('returns a playable %s in the terminal and browser', (ref, phrases) => {
  for (const phrase of phrases) {
    const result = lookup(core, phrase, { limit: 1 });
    const [id, element] = ref.split(':');
    expect(result.hits[0], phrase).toMatchObject({ id, ...(element ? { element } : {}) });
    expect(result.example, phrase).toBeDefined();
    expect(searchEffects(browser, phrase, { limit: 1 }), phrase).toEqual(result.hits);
  }
});

it('keeps contexts on published targets and honors explicit filters and exact IDs', () => {
  for (const { variant, element } of core.index.contexts) {
    expect(
      core.index.cells.some((c) => c.id === variant && (!element || c.element === element)),
      variant,
    ).toBe(true);
  }
  const matches = searchEffects(browser, 'an exploding barrel', { role: 'impact' });
  expect(matches.every((hit) => hit.id.startsWith('impact/'))).toBe(true);
  expect(searchEffects(browser, 'explosion/barrel:ice')).toEqual([]);
  expect(searchEffects(browser, 'explosion/barrel:fire', { style: 'realistic' })[0]?.style).toBe('realistic');
});
