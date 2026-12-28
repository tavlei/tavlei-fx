// Bake in the local +X direction. Rotate the whole scene around +Y to
// match the chosen heading. The stump stays on the original ground point.
import { animatedModel, animatedPart, stablePose } from './animated.mjs';

export const trees = ['apple', 'spruce', 'birch', 'cherry'].map((name) => ({
  name,
  slug: 'death/' + name + '_fall/toon',
}));
export const treeFor = (row) => trees.find((tree) => tree.slug === row.slug);
const check = (ok, label) => {
  if (!ok) throw Error('Woodcut needs ' + label);
};
export function treeRig(tree, fx) {
  check(tree && tree.slug === fx.id + '/' + fx.style, 'the matching tree');
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const names = ['root', 'crown', 'bough', ...(tree.name === 'apple' ? ['fruit_0', 'fruit_1', 'fruit_2'] : [])];
  const models = parts.map((e) => animatedPart(fx, e, 'wood', e.id.slice(5)));
  const texture = 'textures/procedural/wood_' + tree.name + '.png';
  check(models.length === names.length, 'all the parts');
  const knots = new Set([0, 1]);
  for (const [i, p] of models.entries()) {
    const file = i < 3 ? tree.name + '_' + names[i] : 'pippin';
    check(
      p.name === names[i] && p.texture === texture && p.mesh === 'meshes/wood_' + file + '.mesh.json',
      'one matching set of parts',
    );
    // Include the exact time of each change of slope. A fixed sample
    // interval can miss the bottom of the impact or shorten a rebound.
    const part = parts[i];
    for (const curve of [...part.rotation3dOverPhase, ...part.offsetOverPhase])
      for (const [t] of curve) knots.add(t);
  }
  const events = {};
  let previous = 0;
  for (const [name, id] of [
    ['cut', 'chips_0'],
    ['brush', 'contact_0'],
    ['land', 'contact_1'],
  ]) {
    const layer = fx.emitters.find((e) => e.id === id);
    const t = layer?.bursts?.[0]?.time;
    check(layer?.phase === parts[0].phase && t > previous && t < models[0].seconds, 'ordered contact times');
    events[name] = t;
    previous = t;
  }
  return {
    models,
    textures: [texture],
    files: [...new Set(models.map((p) => p.mesh)), texture],
    knots: [...knots].sort((a, b) => a - b),
    events,
  };
}
export function makeTree(tree, rig, assets) {
  const { models, textures, knots, events } = rig;
  return animatedModel(
    {
      name: tree.name,
      effects: [tree.slug],
      models,
      textures,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        { name: 'Fell', seconds: models[0].seconds, knots, events, read: (p, t) => stablePose(p.pose(t)) },
      ],
    },
    assets,
  );
}
