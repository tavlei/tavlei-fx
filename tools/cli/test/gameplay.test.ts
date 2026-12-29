import { expect, it } from 'vitest';
import { publicIndex, readIndexData } from '../../../spec/src/search/browser';
import { searchEffects } from '../../../spec/src/search/phrases';
import { loadCore, lookup, showEffect } from '../src/core';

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

it.each([
  'ice ring on landing',
  'ледяное кольцо при приземлении',
  '落地时出现冰环',
  '着地時に氷の輪',
])('offers the same hook and share link for %s', (phrase) => {
  const { example } = lookup(core, phrase);
  expect(example?.gameplay).toEqual(lookup(core, 'nova/ring:ice', { event: 'landing' }).example?.gameplay);
  expect(example?.gameplay).toMatchObject({
    event: 'landing',
    link: 'https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&style=toon&event=landing',
    three: expect.stringContaining('at: landingPoint'),
    unity: expect.stringContaining('"nova/ring", landingPoint'),
  });
  expect(example?.source).not.toContain('landingPoint');
  expect(example?.unity.source).not.toContain('landingPoint');
});

it('selects live anchors only for a homing launch and keeps phrase data out of code and links', () => {
  const example = lookup(core, 'magic missile on launch SECRET_WORD').example;
  expect(example?.gameplay?.three).toContain('from: wand, to: target');
  expect(example?.gameplay?.unity).toContain('from: wand, to: target');
  expect(JSON.stringify(example)).not.toContain('SECRET_WORD');
  expect(lookup(core, 'fireball when the wizard casts').example?.gameplay?.three).toContain('from: origin, to: aimPoint');
});

it('keeps ambiguous, incompatible and negated phrases on the static example', () => {
  for (const phrase of ['ice nova never on landing', 'ice nova on landing and on hit', 'fire wings on landing']) {
    const { example } = lookup(core, phrase);
    expect(example?.events.length).toBeGreaterThan(0);
    expect(example?.gameplay).toBeUndefined();
  }
});

it('reports incompatible requests with supported keys instead of returning misleading code', () => {
  for (const event of ['flight', '__proto__', 'toString', '', 'landing&bad=true']) {
    const r = lookup(core, 'ice ring on landing', { event });
    expect(r.example).toBeUndefined();
    expect(r.eventError).toContain('Available events: landing, hit');
    expect(r.hits[0]?.id).toBe('nova/ring');
  }
  const result = showEffect(core, 'aura/wings:fire');
  if (!result.ok) throw Error(result.error);
  for (const ex of result.examples) {
    expect(ex.events).toContain('flight');
    const r = lookup(core, 'aura/wings:fire', { style: ex.style, event: 'flight' });
    expect(r.example?.gameplay?.three).toContain('// On teardown, call handle.stop()');
    expect(r.example?.gameplay?.unity).toContain('// On teardown, call handle.Stop();');
    expect(r.example?.gameplay?.task).toContain('landing');
  }
});

it('checks the actual anchors per style, including variants outside search rankings', () => {
  const result = showEffect(core, 'slash/ground', 'swing');
  if (!result.ok) throw Error(result.error);
  expect(result.examples.map((ex) => ex.style)).toEqual(['toon']);
  expect(result.examples[0]?.gameplay?.three).toContain('swingStart');
  expect(result.variants.some((v) => v.style === 'realistic')).toBe(true);
  const neutral = showEffect(core, 'impact/magic:neutral', 'hit');
  if (!neutral.ok) throw Error(neutral.error);
  expect(neutral.cells).toHaveLength(0);
  expect(neutral.examples[0]?.gameplay?.unity).toContain('hitPoint');
  expect(showEffect(core, 'impact/magic:neutral', 'swing').ok).toBe(false);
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
