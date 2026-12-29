// Temple mechanisms. Each entry lists every joint in authored FXIR order.
// Hinged leaves and the two wings reuse meshes within the same GLB.
import { propRig, reversibleModel } from './prop-rig.mjs';

const leaves = Array.from({ length: 8 }, (_, i) => ['leaf_' + i, 'petal']);
export const switches = [
  [
    'lever',
    'finch_lever',
    ['base', ['handle', 'arm'], ['left', 'wing'], ['right', 'wing'], 'lower', 'upper', 'flag'],
  ],
  ['lily', 'lily_plate', ['base', 'pad', ...leaves, ['stamens', 'pollen'], ['heart', 'seed']]],
  ['mirror', 'sun_mirror', ['base', ['glass', 'disk'], ['rim', 'wheel'], ['compass', 'needle']]],
  ['door', 'owl_door', ['base', 'west', 'east', ['lock', 'seal']]],
].map(([key, id, parts]) => ({ key, parts, name: id.replaceAll('_', '-'), slug: 'spawn/' + id + '/toon' }));
export const switchFor = (row) => switches.find((item) => item.slug === row.slug);
export const switchRig = (item, fx) => propRig(item, fx, 'switches', ['touch', 'trigger', 'ready']);

export function makeSwitch(item, rig, assets) {
  return reversibleModel(item, rig, assets, 'Activate', 'Reset', {
    retract: 'ready',
    release: 'trigger',
    idle: 'touch',
  });
}
