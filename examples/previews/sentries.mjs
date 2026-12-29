// The default pose is armed. The muzzle follows each part under its scene root.
import { socketRig, socketModel } from './socket-rig.mjs';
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

export const sentryRig = (item, fx) => socketRig(item, fx, 'sentries', ['armed', 'release'], 'release');

export function makeSentry(item, rig, assets) {
  const { armed, release } = rig.events;
  return socketModel(item, rig, assets, armed, (slice, seconds) => [
    slice('Build', 0, armed, { armed }),
    slice('Fire', armed, seconds, {
      release: +(release - armed).toFixed(7),
      ready: +(seconds - armed).toFixed(7),
    }),
  ]);
}
