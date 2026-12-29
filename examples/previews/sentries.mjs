// Tower models are armed in the default pose. The muzzle follows its joint
// so game code can read its world transform even below a moving scene root.
import { Vector3 } from 'three';
import { propRig } from './prop-rig.mjs';
import { animatedModel, stablePose } from './animated.mjs';
export const sentries = [
  ['koi', 'koi_spout', [['base', 'court'], 'head', 'fin_0', 'fin_1'], 'head', [0, 0, 1.117]],
  ['oak', 'acorn_sling', [['base', 'keep'], 'arm', 'acorn', 'leaf_0', 'leaf_1'], 'arm', [0, 1.167, 0]],
  ['prism', 'prism_spire', [['base', 'spire'], 'gem', 'lens_0', 'lens_1', 'lens_2'], 'gem', [0, 0.637, 0]],
  [
    'bell',
    'storm_belfry',
    [['base', 'belfry'], 'chime', 'striker', 'arc_0', 'arc_1'],
    'chime',
    [0, -1.062, 0.642],
  ],
].map(([key, id, parts, parent, translation]) => ({
  key,
  parts,
  slug: 'summon/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  socket: {
    parent,
    name: 'muzzle',
    translation,
    rotation: key === 'prism' ? [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] : [0, 0, 0, 1],
  },
}));
export const sentryFor = (row) => sentries.find((item) => item.slug === row.slug);

export function sentryRig(item, fx) {
  const rig = propRig(item, fx, 'sentries', ['armed', 'release']);
  const { parent, translation } = item.socket;
  const carrier = rig.models.find((p) => p.name === parent);
  const pose = carrier.pose(rig.events.release / carrier.seconds);
  const point = new Vector3(...translation)
    .multiply(new Vector3(...pose.scale))
    .applyQuaternion(pose.rotation)
    .add(new Vector3(...pose.translation));
  const cue = fx.emitters.find((e) => e.id === 'release');
  const origin = cue.offsetOverPhase;
  if (
    !origin?.every((keys) => keys.length === 1 && Number.isFinite(keys[0][1])) ||
    point.distanceTo(new Vector3(...origin.map((keys) => keys[0][1]))) > 0.00001
  )
    throw Error('Release must be at the muzzle');
  return rig;
}

export function makeSentry(item, rig, assets) {
  const {
    models,
    textures,
    knots,
    events: { armed, release },
  } = rig;
  const seconds = models[0].seconds;
  function slice(name, start, end, events) {
    const length = end - start;
    const times = knots.map((t) => (t * seconds - start) / length).filter((t) => t > 1e-6 && t < 1 - 1e-6);
    const cue = events.release;
    if (cue !== undefined) {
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
      rest: (p) => stablePose(p.pose(armed / seconds)),
      clips: [
        slice('Build', 0, armed, { armed }),
        slice('Fire', armed, seconds, {
          release: Number((release - armed).toFixed(7)),
          ready: Number((seconds - armed).toFixed(7)),
        }),
      ],
    },
    assets,
  );
}
