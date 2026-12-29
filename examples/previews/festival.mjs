// Hold the last Cook frame while the customer waits. Serve brings the
// stall back to the built pose. The pickup node rides with the order.
import { socketRig, socketModel } from './socket-rig.mjs';

const kernels = Array.from({ length: 7 }, (_, i) => 'kernel_' + i);
export const festival = [
  ['waffle', 'waffle_roost', 'cake', ['iron', 'cake', 'butter']],
  ['ice', 'snow_cone', 'cup', ['blade', 'cup', 'scoop', 'cherry']],
  ['bao', 'panda_steamer', 'tray', ['tray', 'lid', 'bun_0', 'bun_1', 'bun_2']],
  ['corn', 'popcorn_parade', 'box', ['star', 'kettle', 'box', 'pile', ...kernels]],
].map(([key, id, parent, parts]) => ({
  key,
  parts: ['counter', 'roof', ...parts],
  slug: 'spawn/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  socket: { parent, name: 'pickup', translation: [0, 0, 0], rotation: [0, 0, 0, 1] },
}));
export const festivalFor = (row) => festival.find((item) => item.slug === row.slug);
export const festivalRig = (item, fx) =>
  socketRig(item, fx, 'festival', ['built', 'cook', 'ready', 'collect', 'reset'], 'collect');

export function makeFestival(item, rig, assets) {
  const { built, cook, ready, collect, reset } = rig.events;
  const relative = (t, origin) => Number((t - origin).toFixed(7));
  return socketModel(item, rig, assets, built, (slice, seconds) => [
    slice('Build', 0, built, { built }),
    slice('Cook', built, ready, { cook: relative(cook, built), ready: relative(ready, built) }),
    slice('Serve', ready, seconds, { collect: relative(collect, ready), reset: relative(reset, ready) }),
  ]);
}
