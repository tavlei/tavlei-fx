// Solve the constant-gravity trajectory for a fixed travel time. The game
// chooses the flight time. A longer shot therefore has a different speed.
import { AnimationMixer, LoopOnce, Vector3 } from 'three';
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const round = (t) => Math.round(t * 1e9) / 1e9;

export function arcBetween(from, to, flight, gravity = 14) {
  if (!(Number.isFinite(flight) && flight > 0 && Number.isFinite(gravity) && gravity >= 0))
    throw Error('Invalid flight or gravity');
  const origin = from.clone(),
    velocity = to
      .clone()
      .sub(from)
      .multiplyScalar(1 / flight);
  velocity.y += 0.5 * gravity * flight;
  return {
    velocity: velocity.clone(),
    at(elapsed, point = new Vector3()) {
      const t = clamp(elapsed, 0, flight);
      point.copy(origin).addScaledVector(velocity, t);
      point.y -= 0.5 * gravity * t * t;
      return point;
    },
  };
}

function find(model, node, clip) {
  const object = model.scene.getObjectByName(node);
  const animation = model.animations.find((a) => a.name === clip);
  if (!object || !animation || !(animation.duration > 0)) throw Error('Expected ' + node + ' and ' + clip);
  return { object, animation };
}
function hold(mixer, clip) {
  const action = mixer.clipAction(clip).setLoop(LoopOnce, 1).play();
  action.paused = true;
  return action;
}

// For a predictable path, placeTarget must set the root transform from
// absolute seconds, including when sampled out of order. Give this helper
// its own GLTFLoader results. The caller owns the scene and GPU assets.
export function planShot(
  tower,
  target,
  { placeTarget, flight = 0.72, gravity = 14, lead = true, radius = 0.19 } = {},
) {
  if (
    typeof placeTarget !== 'function' ||
    !Number.isFinite(radius) ||
    radius < 0 ||
    !(Number.isFinite(flight) && flight > 0 && Number.isFinite(gravity) && gravity >= 0)
  )
    throw Error('Check shot settings');
  const { object: muzzle, animation: fire } = find(tower, 'muzzle', 'Fire');
  const { object: bullseye, animation: patrol } = find(target, 'bullseye', 'Patrol');
  const { animation: reaction } = find(target, 'bullseye', 'Hit');
  const release = fire.userData?.events?.release;
  if (!Number.isFinite(release) || release <= 0 || release >= fire.duration)
    throw Error('Check the Fire release event');
  const contact = round(release + flight);
  const duration = round(Math.max(fire.duration, contact + reaction.duration));
  const towerMixer = new AnimationMixer(tower.scene),
    targetMixer = new AnimationMixer(target.scene);
  const shoot = hold(towerMixer, fire),
    walk = hold(targetMixer, patrol),
    hit = hold(targetMixer, reaction);
  // A frame can cross either marker. Sample both sockets at the actual
  // cue instants, including motion internal to the target animation.
  function launchPose(t) {
    shoot.time = Math.min(fire.duration, t);
    towerMixer.update(0);
  }
  function targetPose(t, react = false) {
    const elapsed = Math.max(0, t - contact);
    // Once the shot reaches the target plane, keep the root on that
    // position so the discrepancy is visible even after a miss.
    const pathTime = Math.min(t, contact);
    placeTarget(target.scene, pathTime);
    const u = react ? clamp(elapsed / 0.108, 0, 1) : 0;
    const weight = u * u * (3 - 2 * u);
    walk.time = pathTime % patrol.duration;
    walk.setEffectiveWeight(1 - weight);
    hit.time = Math.min(reaction.duration, elapsed);
    hit.setEffectiveWeight(weight);
    targetMixer.update(0);
  }
  const readPoint = (object) => object.getWorldPosition(new Vector3());
  launchPose(release);
  const origin = readPoint(muzzle);
  targetPose(release);
  const atLaunch = readPoint(bullseye);
  targetPose(contact);
  const atContact = readPoint(bullseye);
  const end = lead ? atContact : atLaunch;
  const arc = arcBetween(origin, end, flight, gravity);
  const distance = arc.at(flight).distanceTo(atContact);
  const connects = distance <= radius + 1e-9;
  let time = 0,
    disposed = false;
  function pose(t) {
    time = t;
    launchPose(t);
    targetPose(t, connects);
  }
  pose(0);
  return {
    origin,
    atLaunch,
    atContact,
    release,
    contact,
    flight,
    duration,
    connects,
    distance,
    arc,
    get time() {
      return time;
    },
    get airborne() {
      return time >= release && time < contact;
    },
    get end() {
      return time === duration;
    },
    // Scrubbing redraws a pose without sending gameplay callbacks.
    seek(t) {
      if (!disposed && Number.isFinite(t)) pose(clamp(t, 0, duration));
    },
    advance(dt) {
      if (disposed || !(dt > 0) || !Number.isFinite(dt) || time === duration) return [];
      const before = time;
      let next = Math.min(duration, time + dt);
      for (const cue of [release, contact, duration]) if (Math.abs(cue - next) < 1e-12) next = cue;
      pose(next);
      const events = [];
      if (before < release && next >= release)
        events.push({ kind: 'release', time: release, point: origin.clone() });
      if (before < contact && next >= contact)
        events.push({ kind: connects ? 'hit' : 'miss', time: contact, point: arc.at(flight) });
      return events;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      towerMixer.stopAllAction();
      targetMixer.stopAllAction();
      towerMixer.uncacheRoot(tower.scene);
      targetMixer.uncacheRoot(target.scene);
    },
  };
}
