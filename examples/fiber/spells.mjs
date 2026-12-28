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
export function spellExample(index, engine, many = false) {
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
  const setup = many
    ? (unity
        ? 'Use Tavlei.Fx, a wand Transform and a nonempty Transform[] targets in Unity 6 URP.'
        : 'Use your fx instance, the wand object and a nonempty targets array of scene objects. Update fx once per frame.') +
      ' Supply onAllHits to finish the volley. Handle cancellation separately if a projectile can stop before impact.'
    : unity
      ? 'Import Tavlei.Fx. Use a Transform for wand and target. The browser shows the three.js version. Check the result in Unity 6 URP.'
      : 'Use the existing fx instance with two scene objects for wand and target. Update fx once per frame in seconds.';
  const instructions = [
    'Add the ' +
      spell.name +
      (many ? ' volley from Rune Break to my ' : ' shot from Rune Break to my ') +
      (unity ? 'Unity 6 URP' : 'three.js') +
      ' game.',
    'Read https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx before integrating the effects.',
    many
      ? 'Launch one shot per target. Start one impact at each reported position. Signal completion once after all hits. Preserve the game’s own collision, health and damage rules.'
      : 'Start the projectile on the cast event. Play the impact once at the hit position. Preserve the game’s own collision, health and damage rules.',
    setup,
    source,
    'Use the toon style for both effects. Verify the assets and cast twice, including once with a moving target.',
  ].join('\n');
  const url = (ref) =>
    'https://tavlei.github.io/tavlei-fx/?' + new URLSearchParams({ fx: ref, style: 'toon', engine });
  return { source, setup, instructions, flight: url(spell.shot), impact: url(spell.impact) };
}
