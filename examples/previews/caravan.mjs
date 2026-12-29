// The folding buildings share their mesh tracks with the FXIR effect.
// Hanging decorations are smaller or larger instances of the same star.
import { animatedModel, stablePose } from './animated.mjs';
import { propRig } from './prop-rig.mjs';

const folds = [0, 1].flatMap((side) =>
  Array.from({ length: 4 }, (_, i) => ['fold_' + side + '_' + i, 'drape']),
);
export const caravan = [
  [
    'tent',
    'ridge_tent',
    ['base', ['west', 'roof'], ['east', 'roof'], 'ridge', ['pennant', 'flag'], ['lantern', 'lamp']],
  ],
  ['cart', 'orchard_cart', ['base', ['awning', 'canopy'], ['shelf', 'counter'], 'sign']],
  ['tower', 'cuckoo_tower', ['base', 'drum', ['house', 'head'], 'minute', 'hour', ['cuckoo', 'bird']]],
  [
    'stage',
    'moon_stage',
    ['base', ['apron', 'lift'], ['arch', 'frame'], ...folds, 'moon', 'star_0', 'star_1', 'star_2'],
  ],
].map(([key, id, parts]) => ({ key, parts, name: id.replaceAll('_', '-'), slug: 'spawn/' + id + '/toon' }));
export const caravanFor = (row) => caravan.find((item) => item.slug === row.slug);
export const caravanRig = (item, fx) => propRig(item, fx, 'caravan', ['release', 'brace', 'ready']);

export function makeCaravan(item, rig, assets) {
  const { models, textures, knots, events } = rig;
  const seconds = models[0].seconds;
  const beforeEnd = (event) => Number((seconds - events[event]).toFixed(7));
  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      models,
      textures,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        { name: 'Deploy', seconds, knots, events, read: (p, t) => stablePose(p.pose(t)) },
        {
          name: 'Pack',
          seconds,
          knots: knots.map((t) => 1 - t).reverse(),
          events: { close: beforeEnd('ready'), fold: beforeEnd('brace'), packed: beforeEnd('release') },
          read: (p, t) => stablePose(p.pose(1 - t)),
        },
      ],
    },
    assets,
  );
}
