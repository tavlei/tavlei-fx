import { normalize } from '../spec/src/search/text.ts';
import { gameEvents } from './game-events.mjs';

// Explicit time or condition phrases only. A role such as "impact" or a
// second, conflicting event is not enough to choose a trigger for the game.
const triggers = [
  [
    'landing',
    /\b(?:on landing|upon landing|when (?:i land|(?:the )?(?:character|hero|player|wizard|mage|enemy|she|he|it) lands))\b|при приземлении|после приземления|(?:игрок|герой|маг) приземляется|落地时|着地(?:時|したら|すると|の瞬間)/,
  ],
  [
    'jump',
    /\b(?:on jump|on takeoff|when i jump|when the player jumps)\b|при прыжке|в момент прыжка|起跳时|ジャンプ時/,
  ],
  [
    'step',
    /\b(?:(?:on|at|with) (?:each |every )?(?:footstep|step)|each footstep)\b|при каждом шаге|на каждый шаг|每一步|一歩ごと|足を踏み出すたび/,
  ],
  [
    'hit',
    /\b(?:on hit|upon impact|on impact|when (?:i hit|it hits|hit by|the projectile hits))\b|при попадании|при ударе|命中时|当たった時|命中時/,
  ],
  [
    'death',
    /\b(?:on death|on defeat|when (?:the |an )?(?:enemy|player|character) dies)\b|при смерти|после гибели|死亡时|死亡時|倒された時/,
  ],
  [
    'spawn',
    /\b(?:on spawn|on respawn|when (?:the |an )?(?:enemy|player|character) spawns)\b|при появлении|при возрождении|生成时|复活时|出現時|リスポーン時/,
  ],
  [
    'pickup',
    /\b(?:on pickup|when (?:i pick up|the player collects))\b|при подборе|когда подбираю|拾取时|拾った時|取得時/,
  ],
  [
    'cast',
    /\b(?:on cast|when (?:i cast|the (?:mage|wizard|player) casts))\b|при касте|при произнесении заклинания|施法时|詠唱時/,
  ],
  ['launch', /\b(?:on launch|when (?:i fire|the player fires))\b|при выстреле|при запуске|发射时|発射時/],
  ['dash', /\b(?:on dash|when i dash|during a dash)\b|при рывке|во время рывка|冲刺时|ダッシュ時/],
  ['swing', /\b(?:on swing|when i swing|during a swing)\b|при взмахе|во время взмаха|挥剑时|剣を振る時/],
  [
    'flight',
    /\b(?:during flight|while flying|in flight|when i fly)\b|во время полета|в полете|飞行时|飛行中|飛んでいる間/,
  ],
  ['equip', /\b(?:on equip|while equipped|when i equip)\b|при экипировке|装备时|装備中/],
  [
    'moving',
    /\b(?:while moving|while running|while walking|when i run|when i walk)\b|при движении|при ходьбе|во время бега|移动时|移動中/,
  ],
  ['place', /\b(?:on placement|when (?:placed|i place))\b|при размещении|при установке|放置时|設置時/],
  [
    'channel',
    /\b(?:while casting|during a cast|while channeling)\b|во время каста|во время заклинания|施法期间|詠唱中/,
  ],
  [
    'status',
    /\b(?:on status applied|when the status is applied)\b|при наложении статуса|施加状态时|状態異常付与時/,
  ],
];

export function eventPhrase(phrase) {
  const text = normalize(phrase);
  if (
    /\b(?:not|never|without|except|avoid|don t|no)\b|(?:^| )(?:не|кроме|без)(?: |$)|不要|别在|除外|しない|以外/.test(
      text,
    )
  )
    return '';
  const matches = triggers.filter(([, rule]) => rule.test(text));
  if (matches.length !== 1) return '';
  return matches[0][0];
}

export function eventFor(id, events, key) {
  if (key === 'cast' && id.startsWith('projectile/') && events.includes('launch')) return 'launch';
  return events.includes(key) ? key : '';
}

export function eventIn(row, phrase) {
  return eventFor(row.id, gameEvents(row).map((e) => e.key), eventPhrase(phrase));
}
