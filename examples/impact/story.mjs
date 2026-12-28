// All three projectiles use the same game event. Their flight paths and
// impact phase boundaries come from the selected authored FXIR.
export const shots = [
  { flight: 'projectile/lob:fire', burst: 'impact/finisher:fire', label: 'Arc', key: 'arc' },
  {
    flight: 'projectile/bolt:lightning',
    burst: 'impact/magic:lightning',
    label: 'Straight',
    key: 'straight',
  },
  { flight: 'projectile/missile:fire', burst: 'impact/finisher:fire', label: 'Homing', key: 'homing' },
];
export const tickMs = 10;
export const delayMs = 500;
export const endMs = 2250;
export const start = [-2.28, 0, 0];
export const aim = [2.28, 0, 0];

export function height(ms, lift) {
  const t = Math.min(1, Math.max(0, ms / 640));
  return lift * t * t * (3 - 2 * t);
}

export function arrival(shot, fx) {
  const phase = fx.phases.find((p) => p.name === 'impact');
  const ms = Math.round(phase?.start * 1000);
  if (
    fx.id !== shot.flight.split(':')[0] ||
    fx.motion.kind !== shot.key ||
    !Number.isFinite(ms) ||
    ms <= delayMs ||
    ms >= endMs ||
    ms % tickMs
  )
    throw Error('Review the authored arrival for ' + shot.key);
  return ms;
}

// Use integer ticks so replay and dragging advance exactly the same frames.
// The timer uses simulation time here so the comparison also works when paused.
export function cast(fx, shot, target, trigger, lift) {
  if (!shots.includes(shot) || !['timer', 'hit'].includes(trigger)) throw Error('Unknown shot or trigger');
  let age = 0,
    hit,
    burst;
  const move = () => target.position.set(aim[0], height(age, lift), aim[2]);
  const mark = (position) => ({ ms: age, position: [...position] });
  const flash = (position) => {
    burst = mark(position);
    fx.play(shot.burst, { at: burst.position, style: 'toon' });
  };
  move();
  fx.play(shot.flight, { from: [...start], to: target, style: 'toon' }).onHit(({ position }) => {
    hit = mark(position);
    if (trigger === 'hit') flash(position);
  });
  return {
    get time() {
      return age;
    },
    get hit() {
      return hit;
    },
    get burst() {
      return burst;
    },
    advance(ms) {
      if (!Number.isInteger(ms) || ms < age || ms > endMs || ms % tickMs)
        throw Error('Invalid playback time');
      while (age < ms) {
        age += tickMs;
        move();
        fx.update(tickMs / 1000);
        if (age === delayMs && trigger === 'timer') flash(target.position.toArray());
      }
    },
  };
}

export function snippet(shot, engine) {
  if (!shots.includes(shot) || !['three', 'unity'].includes(engine)) throw Error('Unknown example');
  const [projectile, palette] = shot.flight.split(':');
  const [burst, element] = shot.burst.split(':');
  if (engine === 'unity')
    return `Fx.Play("${projectile}", from: muzzle, to: target,
        element: "${palette}", style: "toon")
  .OnHit(hit => {
    Fx.Play("${burst}", hit.Position,
            element: "${element}", style: "toon");
  });`;
  return `fx.play('${shot.flight}', {
  from: muzzle, to: target, style: 'toon'
}).onHit(({ position }) => {
  fx.play('${shot.burst}', {
    at: position, style: 'toon'
  })
})`;
}

export function task(shot, engine) {
  const unity = engine === 'unity';
  return [
    'Add a projectile with a follow-up effect to this ' + (unity ? 'Unity 6 URP' : 'three.js') + ' game.',
    'Read https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx for setup.',
    'Use the existing cast event, muzzle and target. Keep collision, damage and movement in the game.',
    unity
      ? 'Use Tavlei.Fx with Transform references. Verify the result in Unity.'
      : 'Reuse the scene and call fx.update(dt) once per frame with dt in seconds. Dispose the FX instance at scene teardown.',
    snippet(shot, engine),
    'For a purely visual impact use the position reported by the projectile. If gameplay supplies the actual contact point, use that event for the burst instead. Never trigger the same burst twice.',
    'Cast twice. Move the target after launch and verify that the ' +
      shot.label.toLowerCase() +
      ' shot ' +
      (shot.key === 'homing' ? 'tracks the target.' : 'keeps the original aim point.'),
  ].join('\n');
}
