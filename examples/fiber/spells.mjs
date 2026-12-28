import { labels, message } from './languages.mjs';

// Keep the bottom row usable with a non-Latin keyboard layout as well
// as the printed letters on a keyboard such as QWERTZ.
export const spellKeys = ['Z', 'X', 'C'];
export function spellKey(e) {
  if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.isComposing || e.repeat) return -1;
  if (['1', '2', '3'].includes(e.key)) return Number(e.key) - 1;
  const letter = spellKeys.indexOf(e.key?.toUpperCase());
  if (letter >= 0) return letter;
  return spellKeys.findIndex((name) => e.code === 'Key' + name);
}

// Each shot plays once. The impact starts only when the projectile reaches the ward.
export const spells = [
  {
    name: 'Ember',
    color: '#ff8059',
    icon: 'M12 1 20 12 20 17 15 22 9 22 4 17 4 12 9 6 10 13 13 10Z M12 14 9 18 12 21 15 18Z',
    shot: 'projectile/lob:fire',
    impact: 'explosion/small:fire',
  },
  {
    name: 'Frost',
    color: '#8adfff',
    icon: 'M10.7 1h2.6v6.9l6-3.5 1.3 2.3-6 3.4h6.9v2.7h-6.9l6 3.5-1.3 2.3-6-3.5V22h-2.6v-6.9l-6 3.5-1.3-2.3 6-3.5H2.5v-2.7h6.9l-6-3.4 1.3-2.3 6 3.5Z',
    shot: 'projectile/shuriken:ice',
    impact: 'nova/shard:ice',
  },
  {
    name: 'Volt',
    color: '#ffe26d',
    icon: 'M12 1H21L14 9H20L5 23L10 13H4Z',
    shot: 'projectile/bolt:lightning',
    impact: 'explosion/emp:lightning',
  },
];
export const blocked = 'impact/magic:arcane';
export const finish = 'celebration/confetti:neutral';
export const targets = 9;

// No immediate repeats. random() supplies a number in [0, 1).
export function nextWard(current, random = Math.random) {
  return (current + 1 + Math.floor(random() * (spells.length - 1))) % spells.length;
}

export function startRound(ward = 0) {
  return { ward, hits: 0, misses: 0, started: null, seconds: null, casting: null, last: null };
}
export function aim(round, spell, now) {
  if (round.casting !== null || round.seconds !== null || !Number.isInteger(spell) || !spells[spell])
    return round;
  return { ...round, started: round.started ?? now, casting: spell, last: null };
}

export function land(round, now, random = Math.random) {
  if (round.casting === null) return round;
  if (round.casting !== round.ward) {
    return { ...round, misses: round.misses + 1, casting: null, last: 'blocked' };
  }
  const hits = round.hits + 1;
  const over = hits === targets;
  return {
    ...round,
    hits,
    casting: null,
    last: 'hit',
    ward: over ? round.ward : nextWard(round.ward, random),
    seconds: over ? (now - round.started) / 1000 : null,
  };
}

// Only named spells from this game can supply references for copied code.
export function spellExample(index, engine, many = false, language = 'en') {
  const spell = spells[index];
  if (!spell || !Number.isInteger(index) || !['three', 'unity'].includes(engine))
    throw Error('Unknown spell or engine');
  const unity = engine === 'unity';
  const [shot, element] = spell.shot.split(':');
  const [impact, tint] = spell.impact.split(':');
  const single = unity
    ? `Fx.Play("${shot}", from: wand, to: target,
    element: "${element}", style: "toon")
  .OnHit(hit => Fx.Play("${impact}", hit.Position,
    element: "${tint}", style: "toon"));`
    : `fx.play('${spell.shot}', { from: wand, to: target, style: 'toon' })
  .onHit(({ position }) => {
    fx.play('${spell.impact}', { at: position, style: 'toon' })
  })`;
  const source = !many
    ? single
    : unity
      ? `int remaining = targets.Length;
foreach (Transform target in targets) {
  Fx.Play("${shot}", from: wand, to: target,
      element: "${element}", style: "toon")
    .OnHit(hit => {
      Fx.Play("${impact}", hit.Position,
        element: "${tint}", style: "toon");
      if (--remaining == 0) onAllHits();
    });
}`
      : `let remaining = targets.length
for (const target of targets) {
  fx.play('${spell.shot}', { from: wand, to: target, style: 'toon' })
    .onHit(({ position }) => {
      fx.play('${spell.impact}', { at: position, style: 'toon' })
      if (--remaining === 0) onAllHits()
    })
}`;
  const t = labels[language] ?? labels.en;
  const setup = many ? (unity ? t.csVolley : t.jsVolley) + ' ' + t.cancel : unity ? t.csShot : t.jsShot;
  const instructions = [
    message(many ? t.taskVolley : t.taskShot, {
      spell: t.spellNames[index],
      engine: unity ? 'Unity 6 URP' : 'three.js',
    }),
    message(t.readSkill, { url: 'https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx' }),
    many ? t.taskMany : t.taskOne,
    setup,
    source,
    t.check,
  ].join('\n');
  const url = (ref) =>
    'https://tavlei.github.io/tavlei-fx/?' + new URLSearchParams({ fx: ref, style: 'toon', engine });
  return { source, setup, instructions, flight: url(spell.shot), impact: url(spell.impact) };
}
