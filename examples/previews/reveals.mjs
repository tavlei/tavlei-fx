// Rebuild one animation from the rigid FXIR parts. Only listed parts are
// exported. Glints, impacts, shadows and pollen stay in the effect player.
import { animatedModel, stablePose } from './animated.mjs';
import { propRig } from './prop-rig.mjs';

export const reveals = [
  ['coffer', 'coin_coffer', ['base', 'lid', ...Array.from({ length: 6 }, (_, i) => 'coin_' + i)]],
  ['mimic', 'mimic_snap', ['base', 'jaw', 'brow', 'tongue']],
  ['lotus', 'lotus_geode', ['base', ...Array.from({ length: 6 }, (_, i) => 'petal_' + i), 'heart']],
  ['shrine', 'sun_shrine', ['base', 'left', 'fan_left', 'right', 'fan_right', 'sun']],
].map(([key, id, parts]) => ({ key, parts, name: id.replaceAll('_', '-'), slug: 'spawn/' + id + '/toon' }));

export const revealFor = (row) => reveals.find((item) => item.slug === row.slug);
export const revealRig = (item, fx) => propRig(item, fx, 'reveal', ['unlock', 'release', 'accent']);

export function makeReveal(item, rig, assets) {
  const { models, textures, knots, events } = rig;
  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      models,
      textures,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        { name: 'Open', seconds: models[0].seconds, knots, events, read: (p, t) => stablePose(p.pose(t)) },
      ],
    },
    assets,
  );
}
