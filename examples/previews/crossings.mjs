// The landing node is expressed in the moving part's local coordinates.
// Bridge access starts at ready. A lift or tram carries a rider all the
// way from depart to arrive, including the last swing at the terminus.
import { socketRig } from './socket-rig.mjs';
import { reversibleModel } from './prop-rig.mjs';

export const crossings = [
  [
    'maple',
    'maple_drawbridge',
    'west',
    [1.356, 0.074, 0],
    [
      ['base', 'banks'],
      ['west', 'span'],
      ['west_drum', 'drum'],
      ['east', 'span'],
      ['east_drum', 'drum'],
    ],
  ],
  [
    'sun',
    'sun_turntable',
    'track',
    [0, 0.151, 0],
    [
      ['base', 'foundation'],
      ['bearing', 'gear'],
      ['track', 'deck'],
      ['west_signal', 'arm'],
      ['west_lock', 'link'],
      ['east_signal', 'arm'],
      ['east_lock', 'link'],
    ],
  ],
  ['pine', 'pine_tram', 'cabin', [0, -1.123, 0], [['base', 'banks'], 'yoke', ['wheel', 'roller'], 'cabin']],
  ['mine', 'quarry_lift', 'car', [0, 0, 0], [['base', 'frame'], 'car', ['wheel', 'gear'], 'weight']],
].map(([key, id, parent, translation, parts]) => ({
  key,
  parts,
  slug: 'spawn/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  ride: key === 'pine' || key === 'mine',
  socket: { parent, name: 'landing', translation, rotation: [0, 0, 0, 1] },
}));
export const crossingFor = (row) => crossings.find((item) => item.slug === row.slug);
export const crossingRig = (item, fx) =>
  socketRig(item, fx, 'crossing', ['signal', 'depart', 'arrive', 'ready'], 'arrive');
export function makeCrossing(item, rig, assets) {
  const [forward, reverse] = item.ride ? ['Ride', 'Return'] : ['Deploy', 'Retract'];
  return reversibleModel(item, rig, assets, forward, reverse, {
    signal: 'ready',
    depart: 'arrive',
    arrive: 'depart',
    ready: 'signal',
  });
}
