// Start with a completed base. A game can replay the separate Build
// action at placement, then trigger Upgrade once when the tier changes.
import { socketRig, socketModel } from './socket-rig.mjs';

export const upgrades = [
  ['beacon', 'harbor_beacon', 'lens', 'pier', ['shaft', 'gallery', ['lens', 'light']]],
  [
    'lily',
    'lily_spring',
    'pearl',
    'pool',
    [
      'column',
      ...Array.from({ length: 6 }, (_, i) => 'petal_' + i),
      ['pearl', 'orb'],
      ['streams', 'jets'],
      ...Array.from({ length: 4 }, (_, i) => 'drop_' + i),
    ],
  ],
  [
    'clock',
    'clock_hall',
    'minute',
    'market',
    ['tower', 'hour', 'minute', ['west', 'bell'], ['east', 'bell']],
  ],
  ['kite', 'sky_harbor', 'rotor', 'pad', [['station', 'port'], ['rotor', 'prop'], 'left', 'right']],
].map(([key, id, parent, origin, parts]) => ({
  key,
  parts: [['foundation', origin], ...parts],
  slug: 'level_up/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  socket: { parent, name: 'power_socket', translation: [0, 0, 0], rotation: [0, 0, 0, 1] },
}));
export const upgradeFor = (row) => upgrades.find((item) => item.slug === row.slug);
export const upgradeRig = (item, fx) =>
  socketRig(item, fx, 'upgrade', ['built', 'unlock', 'ready', 'power', 'settled'], 'power');
export function makeUpgrade(item, rig, assets) {
  const { built, unlock, ready, power, settled } = rig.events;
  const local = (t) => Number((t - built).toFixed(7));
  return socketModel(item, rig, assets, built, (slice, seconds) => [
    slice('Build', 0, built, { built }),
    slice('Upgrade', built, seconds, {
      unlock: local(unlock),
      ready: local(ready),
      power: local(power),
      settled: local(settled),
    }),
  ]);
}
