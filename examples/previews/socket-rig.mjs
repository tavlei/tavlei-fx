// A named child under a moving part. Sample the same shot or hit that the
// particle player uses, then split its timeline into reusable GLB clips.
import { Vector3 } from 'three';
import { propRig } from './prop-rig.mjs';
import { animatedModel, stablePose } from './animated.mjs';
export function socketRig(item, fx, family, markers, cueId) {
  const rig = propRig(item, fx, family, markers);
  const cue = fx.emitters.find((e) => e.id === cueId);
  const time = rig.events[cueId] ?? 0;
  if (
    cue?.phase !== fx.phases[0].name ||
    cue.anchor !== 'target' ||
    cue.bursts.length !== 1 ||
    cue.bursts[0].time !== time ||
    cue.bursts[0].count !== 1
  )
    throw Error('Missing ' + cueId + ' marker');
  const { parent, translation } = item.socket;
  const carrier = rig.models.find((p) => p.name === parent);
  const pose = carrier.pose(time / carrier.seconds);
  const point = new Vector3(...translation)
    .multiply(new Vector3(...pose.scale))
    .applyQuaternion(pose.rotation)
    .add(new Vector3(...pose.translation));
  const origin = cue.offsetOverPhase;
  if (
    !origin?.every((keys) => keys.length === 1 && Number.isFinite(keys[0][1])) ||
    point.distanceTo(new Vector3(...origin.map((keys) => keys[0][1]))) > 0.00001
  )
    throw Error(cueId + ' must be at ' + item.socket.name);
  return rig;
}

export function socketModel(item, rig, assets, split, makeClips) {
  const { models, textures, knots } = rig;
  const seconds = models[0].seconds;
  function slice(name, start, end, events) {
    const length = end - start;
    const times = knots.map((t) => (t * seconds - start) / length).filter((t) => t > 1e-6 && t < 1 - 1e-6);
    for (const cue of Object.values(events)) {
      if (cue <= 0 || cue >= length) continue;
      const f = cue / length;
      if (!times.some((t) => Math.abs(t - f) < 0.000001)) times.push(f);
      times.sort((a, b) => a - b);
    }
    return {
      name,
      seconds: length,
      events,
      knots: [0, ...times, 1],
      read: (p, t) => stablePose(p.pose((start + t * length) / seconds)),
    };
  }

  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      models,
      textures,
      socket: item.socket,
      rest: (p) => stablePose(p.pose(split / seconds)),
      clips: makeClips(slice, seconds),
    },
    assets,
  );
}
