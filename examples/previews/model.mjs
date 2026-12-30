// Use one model builder for the gallery, offline archives and local tools.
// The caller supplies a reader rooted at the preview directory.
import { pairFor, landmarkRig, makeLandmark } from './landmarks.mjs';
import { deviceFor, deviceRig, makeDevice } from './devices.mjs';
import { crossingFor, crossingRig, makeCrossing } from './crossings.mjs';
import { upgradeFor, upgradeRig, makeUpgrade } from './upgrades.mjs';
import { festivalFor, festivalRig, makeFestival } from './festival.mjs';
import { patrolFor, patrolRig, makePatrol } from './patrol.mjs';
import { sentryFor, sentryRig, makeSentry } from './sentries.mjs';
import { switchFor, switchRig, makeSwitch } from './switches.mjs';
import { caravanFor, caravanRig, makeCaravan } from './caravan.mjs';
import { revealFor, revealRig, makeReveal } from './reveals.mjs';
import { treeFor, treeRig, makeTree } from './woodcut.mjs';
import { wildlifeFor, wildlifeRig, makeWildlife } from './wildlife.mjs';
import { dioramaRig, makeDiorama } from './diorama.mjs';

const allowed = /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/;

export async function buildModel(row, read, signal) {
  signal?.throwIfAborted();
  if (!allowed.test(row.slug)) throw Error('Unexpected study name');
  const definition = async (slug) =>
    JSON.parse(new TextDecoder().decode(await read('data/' + slug + '.json', signal)));
  const pair = pairFor(row);
  let name, rig, bake;
  if (pair) {
    const [build, broken] = await Promise.all([definition(pair.build), definition(pair.break)]);
    name = pair.name;
    rig = landmarkRig(pair, build, broken);
    bake = (assets) => makeLandmark(pair, rig, assets);
  } else {
    const fx = await definition(row.slug);
    const [item, prepare, generate] =
      [
        [deviceFor(row), deviceRig, makeDevice],
        [crossingFor(row), crossingRig, makeCrossing],
        [upgradeFor(row), upgradeRig, makeUpgrade],
        [festivalFor(row), festivalRig, makeFestival],
        [patrolFor(row), patrolRig, makePatrol],
        [sentryFor(row), sentryRig, makeSentry],
        [switchFor(row), switchRig, makeSwitch],
        [caravanFor(row), caravanRig, makeCaravan],
        [revealFor(row), revealRig, makeReveal],
        [treeFor(row), treeRig, makeTree],
        [wildlifeFor(row), wildlifeRig, makeWildlife],
      ].find(([item]) => item) ?? [];
    if (item) {
      name = item.name;
      rig = prepare(item, fx);
      bake = (assets) => generate(item, rig, assets);
    } else {
      rig = dioramaRig(row, fx);
      // The deployable fruit stand already uses orchard-cart.glb.
      name =
        row.slug === 'environment_loop/orchard_cart/realistic'
          ? 'orchard-cart-loop'
          : row.variant.replaceAll('_', '-');
      bake = (assets) => makeDiorama(row, fx, assets);
    }
  }
  const assets = new Map(
    await Promise.all(rig.files.map(async (path) => [path, await read('assets/' + path, signal)])),
  );
  signal?.throwIfAborted();
  return { filename: 'tavlei-' + name + '.glb', mime: 'model/gltf-binary', bytes: bake(assets) };
}
