import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildSearchIndex, loadCatalog, loadTaxonomy, searchEffects, suggest } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const tax = loadTaxonomy(here('../../taxonomy'));
const catalog = loadCatalog(here('../../catalog.yaml'));
const index = buildSearchIndex(tax, catalog);

const seafrontCases: [string, string[]][] = [
  ['spawn/raise_shell_opera', ['build a shell opera house', 'build the seashell theater', 'raise a coastal theatre', 'построить театр-ракушку', 'постройка оперного театра', 'возвести морской театр', '建造贝壳歌剧院', '搭建海边剧院', '貝殻の劇場を建てる', '海辺のオペラ座を建設']],
  ['explosion/shell_opera_fall', ['destroy the shell opera house', 'break the shell theatre', 'collapse the seashell theater', 'разрушить театр-ракушку', 'обрушение оперного театра', 'взорвать морской театр', '摧毁贝壳歌剧院', '海边剧院倒塌', '貝殻の劇場を壊す', '海辺のオペラ座が崩れる']],
  ['spawn/raise_crab_cannery', ['build a crab cannery', 'build the crab factory', 'assemble a seafood cannery', 'построить крабовый завод', 'возвести консервную фабрику', 'постройка консервного завода', '建造螃蟹罐头厂', '建海鲜工厂', 'カニの缶詰工場を建てる', '水産工場を建設']],
  ['explosion/crab_cannery_burst', ['destroy the crab cannery', 'blow up the crab factory', 'cannery explosion', 'взорвать крабовый завод', 'разрушить консервную фабрику', 'взрыв консервного завода', '炸毁螃蟹罐头厂', '海鲜工厂爆炸', 'カニの缶詰工場を壊す', '水産工場が爆発']],
  ['spawn/raise_whale_dock', ['build a whale boathouse', 'raise the whale dock', 'build a whale boat shed', 'построить эллинг-кит', 'возвести лодочный дом', 'постройка китового дока', '建造鲸鱼船坞', '建造鲸鱼船屋', 'クジラの船小屋を建てる', 'クジラのドックを建設']],
  ['explosion/whale_dock_breach', ['destroy the whale boathouse', 'break the whale dock', 'whale dock collapse', 'разрушить эллинг-кит', 'сломать лодочный дом', 'обрушение китового дока', '摧毁鲸鱼船坞', '鲸鱼船屋倒塌', 'クジラの船小屋を壊す', 'クジラのドックが崩れる']],
  ['spawn/raise_tide_clock', ['build a tide clock', 'raise a harbor clock', 'assemble the tide tower', 'построить приливные часы', 'возвести портовую башню с часами', 'постройка приливной башни', '建造潮汐钟楼', '建港口时钟', '潮汐時計を建てる', '港の時計台を建設']],
  ['explosion/tide_clock_shatter', ['destroy the tide clock', 'shatter the harbor clock', 'tide tower collapse', 'разрушить приливные часы', 'разбить портовую башню с часами', 'обрушение приливной башни', '摧毁潮汐钟楼', '港口时钟倒塌', '潮汐時計を壊す', '港の時計台が崩れる']],
];

describe('seafront construction and break effects', () => {
  for (const [id, phrases] of seafrontCases) {
    it.each(phrases)('%s selects ' + id, (phrase) => {
      expect(searchEffects(index, phrase, { limit: 1 })[0]?.id).toBe(id);
    });
  }
});

const trailCases: [string, string, string[]][] = [
  ['line_wave/burning_trail', 'fire', [
    'When running, the hero leaves a trail of fire',
    'A burning path opens under the player',
    'the fox leaves behind a trail of embers',
    'За героем остаётся огненный след',
    '火焰轨迹',
    '炎の足跡',
  ]],
  ['line_wave/frost_path', 'ice', [
    'The mage leaves an icy trail',
    'A trail of ice on the ground',
    'За игроком тянется ледяной след',
    '冰霜轨迹',
    '氷の軌跡',
  ]],
  ['zone/puddle', 'poison', [
    'The slime leaves a pool of poison when defeated',
    'кислотная лужа',
    '毒液池',
    '毒だまり',
  ]],
  ['splash/wake', 'water', [
    'The ship leaves a wake',
  ]],
  ['weapon_trail/ribbon', 'fire', [
    'The sword leaves a trail of fire',
    'Меч оставляет огненный след',
  ]],
  ['weapon_trail/ribbon', 'ice', [
    'The blade leaves an ice trail',
    'Ледяной след меча',
    '冰剑拖尾',
    '氷の剣の軌跡',
  ]],
  ['weather/leaves', 'nature', [
    'leaves',
    'autumn leaves',
    'a gust of wind scatters the leaves',
    'leaves on the ground',
    'a trail of leaves',
    'green leaves in the forest',
    'show a trail of fallen leaves',
    'опавшие листья',
    'leaf particles',
    'weather/leaves',
  ]],
];

describe('trails in gameplay instructions', () => {
  for (const [id, element, phrases] of trailCases) {
    it.each(phrases)('finds the target of "%s"', (phrase) => {
      expect(searchEffects(index, phrase, { limit: 1 })[0]).toMatchObject({ id, element });
    });
  }
});

// phrase -> expected (id, element?) somewhere in the top 3 hits
const fixtures: [string, string, string?][] = [
  // English
  ['fireball', 'projectile/orb', 'fire'],
  ['ice wave around the player', 'nova/ring', 'ice'],
  ['frost nova', 'nova/ring', 'ice'],
  ['healing effect', 'heal/burst'],
  ['hit effect', 'impact/spark'],
  ['sword slash', 'slash/arc'],
  ['lightning strike from the sky', 'sky_strike/lightning_strike', 'lightning'],
  ['poison status', 'status/poison'],
  ['shield bubble', 'shield/bubble'],
  ['teleport blink', 'teleport/blink'],
  ['coin pickup', 'pickup/coin'],
  ['rain', 'weather/rain'],
  ['tornado', 'vortex/tornado'],
  // Russian
  ['огненный шар во врага', 'projectile/orb', 'fire'],
  ['лечение', 'heal/burst'],
  ['ледяная нова вокруг игрока', 'nova/ring', 'ice'],
  ['удар мечом', 'slash/arc'],
  ['щит', 'shield/bubble'],
  ['телепортация', 'teleport/blink'],
  ['яд', 'status/poison'],
  ['оглушение', 'status/stun'],
  ['дождь', 'weather/rain'],
  ['взрыв', 'explosion/large'],
  // Chinese
  ['冰霜新星', 'nova/ring', 'ice'],
  ['火球术', 'projectile/orb', 'fire'],
  ['受击特效', 'impact/spark'],
  ['治疗', 'heal/burst'],
  ['护盾', 'shield/bubble'],
  ['闪电', 'chain/lightning', 'lightning'],
  ['中毒', 'status/poison'],
  ['传送', 'teleport/blink'],
  // Japanese
  ['ファイアボール', 'projectile/orb', 'fire'],
  ['氷の盾', 'shield/bubble', 'ice'],
  ['火焰斩', 'slash/arc', 'fire'],
  ['地震', 'ground_slam/quake'],
  ['ヒットエフェクト', 'impact/spark'],
  ['回復', 'heal/burst'],
  ['バリア', 'shield/bubble'],
  ['毒', 'status/poison'],
  ['スタン', 'status/stun'],
  ['爆発', 'explosion/large'],
  ['雷', 'chain/lightning', 'lightning'],
];

describe('phrase search', () => {
  it('has at least 30 fixtures across four languages', () => expect(fixtures.length).toBeGreaterThanOrEqual(30));

  it.each(fixtures)('%s -> %s', (phrase, id, element) => {
    const top = searchEffects(index, phrase, { limit: 3 });
    const found = top.some((h) => h.id === id && (element === undefined || h.element === element));
    expect(found, `${phrase}: got ${top.map((h) => h.key).join(', ')}`).toBe(true);
  });

  it('a hit carries key, axes, score and what matched', () => {
    const [hit] = searchEffects(index, 'fireball');
    expect(hit).toMatchObject({ id: 'projectile/orb', element: 'fire' });
    expect(hit!.key).toBe(`${hit!.id}:fire:${hit!.style}:${hit!.intensity}`);
    expect(hit!.score).toBeGreaterThan(0);
    expect(hit!.matched.some((m) => m.startsWith('element:fire'))).toBe(true);
  });

  it('is deterministic and sorted by score', () => {
    const a = searchEffects(index, 'ice nova around the player', { limit: 20 });
    const b = searchEffects(index, 'ice nova around the player', { limit: 20 });
    expect(a).toEqual(b);
    for (let i = 1; i < a.length; i++) expect(a[i - 1]!.score).toBeGreaterThanOrEqual(a[i]!.score);
  });

  it('a phrase hits several axes at once (role + element + style + intensity)', () => {
    const [hit] = searchEffects(index, 'realistic ice nova');
    expect(hit).toMatchObject({ element: 'ice', style: 'realistic' });
    expect(hit!.id.startsWith('nova/')).toBe(true);
    expect(hit!.matched).toEqual(expect.arrayContaining(['role:nova', 'element:ice', 'style:realistic']));
    const [big] = searchEffects(index, 'ultimate explosion');
    expect(big).toMatchObject({ intensity: 'ultimate' });
    expect(big!.id.startsWith('explosion/')).toBe(true);
  });

  it('style filter keeps only that style', () => {
    const hits = searchEffects(index, 'fireball', { style: 'realistic', limit: 20 });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.style === 'realistic')).toBe(true);
  });

  it('limit caps the list (default 10)', () => {
    expect(searchEffects(index, 'fire', { limit: 4 })).toHaveLength(4);
    expect(searchEffects(index, 'fire').length).toBeLessThanOrEqual(10);
  });

  it('empty, whitespace and garbage phrases return [] without throwing', () => {
    for (const p of ['', '   ', '!!!???', 'qzxv wkjh', '🙂🙂', '\u0000'])
      expect(searchEffects(index, p)).toEqual([]);
  });

  it('normalises case, width and punctuation', () => {
    const base = searchEffects(index, 'fireball', { limit: 5 }).map((h) => h.key);
    expect(searchEffects(index, '  FIREBALL!!! ', { limit: 5 }).map((h) => h.key)).toEqual(base);
    expect(searchEffects(index, 'ＦＩＲＥＢＡＬＬ', { limit: 5 }).map((h) => h.key)).toEqual(base);
  });

  it('simple stemming: plurals and Russian endings', () => {
    const one = searchEffects(index, 'projectile', { limit: 5 }).map((h) => h.key);
    expect(searchEffects(index, 'projectiles', { limit: 5 }).map((h) => h.key)).toEqual(one);
    const ru = searchEffects(index, 'лечение', { limit: 5 }).map((h) => h.key);
    expect(searchEffects(index, 'лечения', { limit: 5 }).map((h) => h.key)).toEqual(ru);
  });

  it('negative control: without synonyms, non-English phrases find nothing', () => {
    const bare = {
      axes: Object.fromEntries(
        Object.entries(tax.axes).map(([k, a]) => [
          k,
          { values: new Map([...a.values].map(([id, v]) => [id, { id, name: (v as any).name }])) },
        ]),
      ),
      statuses: new Map([...tax.statuses].map(([id, v]) => [id, { id, name: (v as any).name }])),
    };
    const stripped = buildSearchIndex(bare, catalog);
    for (const p of ['冰霜新星', 'ファイアボール', 'лечение', 'огненный шар во врага'])
      expect(searchEffects(stripped, p, { limit: 3 })).toEqual([]);
    // and the real index does find them, so the test can fail
    expect(searchEffects(index, '冰霜新星', { limit: 3 }).length).toBeGreaterThan(0);
  });

  it('unverified synonyms rank below verified ones', () => {
    // «импакт» is an unverified ru synonym of impact; «удар» is a verified one
    const verified = searchEffects(index, 'удар', { limit: 1 })[0]!;
    const unverified = searchEffects(index, 'импакт', { limit: 1 })[0]!;
    expect(unverified.score).toBeLessThan(verified.score);
  });
});

describe('ranking: what the first hit should be', () => {
  const first = (p: string) => searchEffects(index, p, { limit: 5 });
  const lowestRank = (role: string) =>
    [...catalog].filter((c) => c.id.startsWith(`${role}/`)).sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9))[0]!;
  const topDemand = (element: string) =>
    Math.max(...catalog.filter((c) => c.element === element).map((c) => c.demand ?? 0));

  it.each(['fire', 'огонь'])('%s: the top hit is a fire-element cell, not a status', (p) => {
    const [hit] = first(p);
    expect(hit!.element).toBe('fire');
    expect(hit!.id.startsWith('status/')).toBe(false);
  });

  it.each(['лечебная аура', 'healing aura'])('%s: the role is heal', (p) => {
    expect(first(p)[0]!.id.startsWith('heal/')).toBe(true);
  });

  it.each(['projectile', 'снаряд'])('%s: the top variant is the highest-demand one (lowest rank)', (p) => {
    const [hit] = first(p);
    expect(hit!.key).toBe(lowestRank('projectile').key);
    expect(hit!.key).toBe('projectile/orb:fire:toon:damage');
  });

  it('lightning: the top hits are the highest-demand lightning cells', () => {
    const top = first('lightning');
    expect(top[0]!.key).toBe('projectile/bolt:lightning:toon:damage');
    for (const h of top) expect(catalog.find((c) => c.key === h.key)!.demand).toBe(topDemand('lightning'));
    expect(top.every((h) => h.element === 'lightning')).toBe(true);
  });

  it('雷: the top hit is a lightning cell', () => expect(first('雷')[0]!.element).toBe('lightning'));

  it('negative control: a word that really names a status still finds the status first', () => {
    expect(first('burning')[0]!.id).toBe('status/burn');
    expect(first('aura')[0]!.id.startsWith('aura/')).toBe(true);
    expect(first('heal')[0]!.id.startsWith('heal/')).toBe(true);
  });
});

describe('suggest ("Did you mean")', () => {
  it('fixes a typo in a role', () => expect(suggest(index, 'projectle')).toContain('projectile'));
  it('fixes a typo in an effect id', () => expect(suggest(index, 'projectil/orb')[0]).toBe('projectile/orb'));
  it('fixes a typo in an element', () => expect(suggest(index, 'fyre')).toContain('fire'));
  it('returns at most 3, and [] for nonsense', () => {
    expect(suggest(index, 'projectle').length).toBeLessThanOrEqual(3);
    expect(suggest(index, 'zzzzzzzzzzzzzzzz')).toEqual([]);
  });
});

it.each([
  ['солнечная вспышка', 'solar flare', 'nova/solar_flare', 'fire'],
  ['разлом времени', 'time fracture', 'nova/time_fracture', 'arcane'],
  ['цветущий лотос', 'lotus bloom', 'aoe/lotus', 'nature'],
  ['затмение', 'eclipse', 'sky_strike/eclipse', 'dark'],
  ['ледяной хребет', 'crystal spine', 'line_wave/crystal_spine', 'ice'],
  ['огненный вихрь', 'fire whirl', 'vortex/fire_whirl', 'fire'],
  ['золотые крылья', 'golden wings', 'aura/wings', 'holy'],
  ['огненный шторм', 'fire storm', 'aoe/firestorm', 'fire'],
])('resolves %s and %s as the first hit', (ru, en, id, element) => {
  for (const phrase of [ru, en]) {
    expect(searchEffects(index, phrase)[0]).toMatchObject({ id, element, style: 'toon' });
  }
});
