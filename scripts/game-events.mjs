// A trigger names a hook in the host game. Homing projectiles need live anchors.
// Only these constants can reach snippets or instructions. The default stays
// the same as the catalog so an unqualified search has a runnable example.
const landing = {
  key: 'landing',
  title: 'On landing',
  at: 'landingPoint',
  task: 'Play once when the actor lands after being airborne. Use the ground contact under the feet as landingPoint. Stay grounded for a few frames, then jump again. Expect one burst per landing.',
};
const jump = {
  key: 'jump',
  title: 'On jump',
  at: 'takeoffPoint',
  task: 'Play once when the game accepts a jump. Capture takeoffPoint at the feet before moving the player up. Test a denied jump too.',
};
const step = {
  key: 'step',
  title: 'On footstep',
  at: 'footPoint',
  task: 'Use the animation contact for each planted foot. Capture the ground contact as footPoint each time. Walk, run and stop. A planted foot should trigger once.',
};
// These studies use two world points for orientation. The print stays at
// the destination, while a felled tree rotates around the starting point.
const print = {
  key: 'step',
  title: 'On footstep',
  from: 'behindFoot',
  to: 'footPoint',
  task: 'At each foot contact, capture footPoint on the ground. Set behindFoot one unit behind footPoint along the horizontal walking direction. Freeze both positions. Turn a corner and check that the toes follow each step.',
};
const fell = {
  key: 'fell',
  title: 'On felling',
  from: 'stumpPoint',
  to: 'fallPoint',
  task: 'On the last cut, capture stumpPoint at the base of the tree and fallPoint one unit away in the horizontal fall direction. Keep both positions fixed. Test two directions and check that the stump stays put.',
};
const hit = {
  key: 'hit',
  title: 'On hit',
  at: 'hitPoint',
  task: 'Play once per confirmed hit at the collision contact hitPoint. Test a moving target and a miss. A miss should produce no hit effect.',
};
const spawn = {
  key: 'spawn',
  title: 'On spawn',
  at: 'spawnPoint',
  task: 'Use spawnPoint after the game places the actor. Check a pooled actor twice at two different spawn positions.',
};
const death = {
  key: 'death',
  title: 'On defeat',
  at: 'lastPosition',
  task: 'Capture lastPosition in the defeat event before the actor is removed or returned to its pool. The effect should finish there even if the actor respawns immediately.',
};
const collect = {
  key: 'pickup',
  title: 'On pickup',
  at: 'itemPoint',
  task: 'Capture itemPoint at the item before it is collected or recycled. Play once on successful collection. Test a rejected pickup.',
};
const cast = {
  key: 'cast',
  title: 'On cast',
  at: 'castPoint',
  task: 'Use the cast release event and the game’s chosen castPoint. Check an interrupted cast and a completed one. Only the completed cast should fire.',
};
const launch = {
  key: 'launch',
  title: 'On launch',
  from: 'origin',
  to: 'aimPoint',
  task: 'Use the launch event. Sample origin at the muzzle or casting hand and aimPoint at the chosen destination at release. Leave the game in charge of hits. Test two different directions.',
};
const tracking = {
  key: 'launch',
  title: 'On launch',
  from: 'wand',
  to: 'target',
  live: true,
  task: 'Use the launch event. Attach wand to the casting hand or muzzle. Pass the moving target itself so the projectile can follow it. Test a sidestep during flight and a target that disappears. Leave the game in charge of hits.',
};
const dash = {
  key: 'dash',
  title: 'On dash',
  from: 'startPoint',
  to: 'endPoint',
  task: 'Use the movement event with the actual startPoint and endPoint of the dash. Test a short dash blocked by a wall.',
};
const swing = {
  key: 'swing',
  title: 'On swing',
  from: 'swingStart',
  to: 'swingEnd',
  task: 'Use the weapon animation event. Sample swingStart and swingEnd for the strike in the game. Check strikes in opposite directions.',
};
const flight = {
  key: 'flight',
  title: 'In flight',
  task: 'Start the loop once on takeoff. Keep its handle on that actor. Stop on landing, cancelled flight or despawn. Fly twice with two actors and check that each has a single loop.',
};
const equip = {
  key: 'equip',
  title: 'While equipped',
  task: 'Start once on equip. Keep the handle on this actor. Stop it before unequip, replacement or despawn. Test an equipment swap.',
};
const moving = {
  key: 'moving',
  title: 'While moving',
  task: 'Start once on entering the movement state. Store the handle on the actor and stop it on exit or despawn. Test start, stop and restart.',
};
const placed = {
  key: 'place',
  title: 'On placement',
  at: 'worldPoint',
  task: 'Place the effect at worldPoint when the game confirms a placement. Keep one handle per placement and stop it on removal. Move the caster and verify the effect stays put.',
};
const applied = {
  key: 'status',
  title: 'On status',
  task: 'Use the affected unit. Set durationSeconds to the remaining lifetime from the game’s status event. Check a refresh on one unit, a second unit and an early cleanse.',
};

const bursts = [landing, hit, step, jump, cast, spawn, death, collect];
const follows = [flight, moving, equip];
const timedTraps = new Set(['forge_press', 'iris_spikes', 'twin_bumpers', 'thunder_idol']);
const trap = {
  key: 'trap',
  title: 'On trap trigger',
  at: 'trapPoint',
  task: 'Start one cycle at the fixed floor position trapPoint. Check who is still in range 1.4 seconds after triggering. Use the game to decide damage once. Test a player who steps away during the warning.',
};
const contact = {
  key: 'hit',
  title: 'On hit',
  from: 'origin',
  to: 'hitPoint',
  task: 'Use the confirmed hit event. Supply origin on the incoming path and hitPoint at the collision. Test two incoming angles and a miss.',
};
const channel = {
  key: 'channel',
  title: 'While casting',
  task: 'Start the loop once when casting begins. Keep the handle on that caster and stop on release, interruption or removal. Test an interrupted cast.',
};
export const statusEffect = (row) => row.lifecycle === 'compound' && row.id.startsWith('status/');
export const followsActor = (row) =>
  row.lifecycle !== 'one_shot' &&
  !statusEffect(row) &&
  row.attach?.length > 0 &&
  row.attach.every((kind) => kind === 'unit' || kind === 'caster');

export function gameEvents(row) {
  const role = row.id.split('/')[0];
  if (role === 'screen') return [];
  if (statusEffect(row)) return [applied];
  if (row.lifecycle === 'one_shot') {
    if (row.single && role === 'ground_slam' && timedTraps.has(row.id.split('/')[1])) return [trap];
    if (row.single) return bursts;
    if (row.homing) return [tracking];
    if (role === 'movement' && row.id.endsWith('_print')) return [print];
    if (role === 'death' && row.id.endsWith('_fall')) return [fell];
    if (['slash', 'weapon_trail'].includes(role)) return [swing];
    if (['impact', 'shield'].includes(role)) return [contact];
    if (['dash', 'teleport', 'smoke_cloud', 'splash'].includes(role)) return [dash];
    return [launch];
  }
  if (followsActor(row) && ['cast', 'magic_circle', 'muzzle'].includes(role)) return [channel];
  if (followsActor(row)) return follows;
  if (row.attach?.some((a) => a === 'point' || a === 'area')) return [placed];
  return [];
}

export function gameEvent(row, key) {
  return key ? gameEvents(row).find((e) => e.key === key) : undefined;
}

export function anchorHint(event, engine) {
  if (event?.live)
    return engine === 'unity'
      ? '// wand and target are Transforms.'
      : '// wand and target are Object3D instances in the scene.';
  if (follows.includes(event) || event === channel)
    return '// ' + event.title + '. Keep the handle on the actor.';
  if (event?.key === 'status') return '// durationSeconds comes from the active status.';
  if (!event?.at && !event?.from) return '';
  const type = engine === 'unity' ? 'Vector3' : '[x, y, z]';
  const who = event.at || event.from + ' and ' + event.to;
  return '// ' + who + ' in world space (' + type + ').';
}
