// Each target has one bullseye, a looping patrol and an immediate hit.
import { socketRig, socketModel } from './socket-rig.mjs';
const partsOf = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const claws = partsOf(2, (i) => ['claw_' + i, ...partsOf(3, (j) => 'leg_' + (3 * i + j))]).flat();
const wheels = partsOf(4, (i) => ['wheel_' + i, ['spring_' + i, 'springs']]).flat();
export const patrol = [
  ['crab', 'clack_crab', ['body', ...claws], 'body', [0, 0.018, 0.8075]],
  [
    'puff',
    'puffer_blimp',
    ['body', 'basket', 'fan', 'fin_0', 'fin_1', ...partsOf(7, (i) => 'spike_' + i)],
    'body',
    [0, -0.007, 1.0265],
  ],
  ['ram', 'spring_ram', ['cart', 'head', ...wheels], 'head', [0, -0.222, 0.8605]],
  ['snail', 'copper_snail', ['boot', 'shell', 'face', 'eye_0', 'eye_1'], 'face', [0, -0.079, 0.5535]],
].map(([key, id, parts, parent, translation]) => ({
  key,
  parts,
  slug: 'impact/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  socket: { parent, name: 'bullseye', translation, rotation: [0, 0, 0, 1] },
}));
export const patrolFor = (row) => patrol.find((item) => item.slug === row.slug);
export const patrolRig = (item, fx) => socketRig(item, fx, 'patrol', ['accent', 'recovered'], 'contact');

export function makePatrol(item, rig, assets) {
  const { accent, recovered } = rig.events;
  return socketModel(item, rig, assets, recovered, (slice, seconds) => [
    slice('Patrol', recovered, seconds, { loop: +(seconds - recovered).toFixed(7) }),
    slice('Hit', 0, recovered, { contact: 0, accent, recovered }),
  ]);
}
