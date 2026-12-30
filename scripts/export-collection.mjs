// After npm run previews. Build from explicit entries and allowlisted content
// only. A previous preview build may have left unrelated files under out/.
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { buildSync } from 'esbuild';
import { devices, deviceRig, makeDevice } from '../examples/previews/devices.mjs';
import { crossings, crossingRig, makeCrossing } from '../examples/previews/crossings.mjs';
import { upgrades, upgradeRig, makeUpgrade } from '../examples/previews/upgrades.mjs';
import { festival, festivalRig, makeFestival } from '../examples/previews/festival.mjs';
import { patrol, patrolRig, makePatrol } from '../examples/previews/patrol.mjs';
import { sentries, sentryRig, makeSentry } from '../examples/previews/sentries.mjs';
import { switches, switchRig, makeSwitch } from '../examples/previews/switches.mjs';
import { caravan, caravanRig, makeCaravan } from '../examples/previews/caravan.mjs';
import { reveals, revealRig, makeReveal } from '../examples/previews/reveals.mjs';
import { trees, treeRig, makeTree } from '../examples/previews/woodcut.mjs';
import { wildlife, wildlifeRig, makeWildlife } from '../examples/previews/wildlife.mjs';
import { landmarks, landmarkRig, makeLandmark } from '../examples/previews/landmarks.mjs';
import { assetMime, assetsFor } from './fx-assets.mjs';
import { hasWalk, buildWalk } from './build-footfalls.mjs';

const source = process.argv[2] ?? 'out/preview',
  name = 'Tavlei-FX-Studies',
  out = process.argv[3] ?? 'out/' + name + '.zip';
const read = (p) => readFileSync(join(source, p));
const string = (p) => read(p).toString('utf8');
const rows = JSON.parse(string('index.json'));
if (!rows.length) throw Error('No effects in that gallery.');
const tree = Object.create(null),
  files = Object.create(null),
  used = new Set();
function include(path, data, compressed = false) {
  if (!/^[\w./-]+$/.test(path) || path.startsWith('/') || path.includes('..'))
    throw Error('Invalid filename ' + path);
  const bytes = typeof data === 'string' ? strToU8(data) : data;
  tree[name + '/' + path] = compressed ? [bytes, { level: 0 }] : bytes;
}
let part = 0;
function resource(path, mime = 'application/octet-stream') {
  if (Object.hasOwn(files, path)) return;
  const bytes = read(path);
  if (
    mime !== 'image/png' &&
    /\/Users\/|\/home\/|file:\/\/\/|\/private\/var\/|https?:\/\/localhost:\d+|gh[pousr]_[A-Za-z0-9]{20,}/i.test(
      bytes.toString(),
    )
  )
    throw Error('Found a machine-specific reference in ' + path);
  const data = 'data:' + mime + ';base64,' + bytes.toString('base64');
  if (path === 'index.json') {
    files[path] = data;
    return;
  }
  // Classic scripts are readable from a local file without HTTP. Pack each
  // payload once and defer its parsing until the player or its ZIP needs it.
  const slot = part++;
  files[path] = slot;
  include(
    'assets/parts/' + slot + '.js',
    'globalThis.TavleiCollection[' + JSON.stringify(path) + ']=' + JSON.stringify(data) + ';\n',
  );
}
function json(path) {
  resource(path, 'application/json');
  return JSON.parse(string(path));
}
function license(path) {
  include('licenses/' + path, read(path));
  resource(path, 'text/plain');
}
for (const licenseName of [
  'LICENSE.txt',
  'three-license.txt',
  'three.quarks-license.txt',
  'quarks.core-license.txt',
  'fflate-license.txt',
  'zod-license.txt',
])
  license(licenseName);
for (const kitFile of ['page.html.txt', 'main.js', 'scene.js', 'player.js', 'runtime.js', 'effect.mjs.txt'])
  resource('kit/' + kitFile);
resource('index.json', 'application/json');
resource('descriptions.ru.json', 'application/json');
let paletteCount = 0;
for (const row of rows) {
  const s = row.slug;
  if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(s) || used.has(s))
    throw Error('Invalid or duplicate effect ' + s);
  used.add(s);
  const fx = json('data/' + s + '.json');
  if (
    fx.id + '/' + fx.style !== s ||
    fx.defaultElement !== row.element ||
    JSON.stringify(Object.keys(fx.elements)) !== JSON.stringify(row.elements)
  )
    throw Error('Rebuild the gallery for ' + s);
  paletteCount += row.elements.length;
  for (const path of assetsFor(fx)) {
    const mime = assetMime(path);
    resource('assets/' + path, mime);
    resource('assets/' + path + '.provenance.json', 'application/json');
  }
  for (const file of ['thumbs/' + s + '.png', 'motion/' + s + '.gif']) include(file, read(file), true);
}
const trail = hasWalk(used);
if (trail) buildWalk(include, true);
let buildings = 0;
for (const pair of landmarks) {
  if (!used.has(pair.build) && !used.has(pair.break)) continue;
  if (!used.has(pair.build) || !used.has(pair.break)) throw Error('Incomplete landmark pair ' + pair.name);
  const rig = landmarkRig(pair, json('data/' + pair.build + '.json'), json('data/' + pair.break + '.json'));
  const assets = new Map(rig.files.map((path) => [path, read('assets/' + path)]));
  include('Models/' + pair.name + '.glb', makeLandmark(pair, rig, assets));
  buildings++;
}
function exportModels(collection, readRig, makeModel) {
  const selected = collection.filter((item) => used.has(item.slug));
  for (const item of selected) {
    const rig = readRig(item, json('data/' + item.slug + '.json'));
    const assets = new Map(rig.files.map((path) => [path, read('assets/' + path)]));
    include('Models/' + item.name + '.glb', makeModel(item, rig, assets));
  }
  return selected;
}
const traps = exportModels(devices, deviceRig, makeDevice);
const crossingsInPack = exportModels(crossings, crossingRig, makeCrossing);
const tiers = exportModels(upgrades, upgradeRig, makeUpgrade);
const foodStands = exportModels(festival, festivalRig, makeFestival);
const targets = exportModels(patrol, patrolRig, makePatrol);
const towers = exportModels(sentries, sentryRig, makeSentry);
const mechanisms = exportModels(switches, switchRig, makeSwitch);
const stalls = exportModels(caravan, caravanRig, makeCaravan);
const props = exportModels(reveals, revealRig, makeReveal);
const timber = exportModels(trees, treeRig, makeTree);
const animals = exportModels(wildlife, wildlifeRig, makeWildlife);
// Chrome and WebKit cannot fetch arbitrary file:// URLs. Images can stay
// ordinary local files. This small index maps every other file to its
// numbered script. The viewer shares repeated loads between selections.
include('assets/collection.js', 'globalThis.TavleiCollection=' + JSON.stringify(files) + ';\n');
const js = buildSync({
  entryPoints: ['examples/previews/main.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  write: false,
  banner: { js: "var viewerBase=new URL('assets/viewer.js',document.baseURI).href;" },
  define: { 'import.meta.url': 'viewerBase' },
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
});
include('assets/viewer.js', js.outputFiles[0].contents);
include('viewer.css', read('viewer.css'));
const placeholder = '<script type="module" src="./assets/viewer.js"></script>';
const html = string('index.html');
if (!html.includes(placeholder)) throw Error('Missing viewer entry point');
include(
  'Open.html',
  html
    .replace(
      placeholder,
      '<script src="./assets/collection.js"></script><script src="./assets/viewer.js"></script>',
    )
    .replace('>Effect previews</span>', '>Offline collection</span>'),
);
include(
  'README.txt',
  [
    'Tavlei FX · ' + rows.length + ' effects in review · ' + paletteCount + ' authored element choices',
    '',
    'Extract the entire archive. Open Open.html in a current WebGL 2 browser.',
    'The gallery works without an internet connection. Keep all the folders next to Open.html.',
    '',
    'Search by name or element. Arrow keys browse and Space pauses playback.',
    'Keep assets/parts intact. The player reads only the files needed for each selection.',
    'Drag the model to orbit it. Use the timeline to inspect a frame.',
    'Choose an element where available. Click Hit for effects that react to events.',
    'Download .mjs saves one file for a three.js game. Select the trigger before export.',
    'Copy task for agent describes how to use that file. Use Code to inspect the call.',
    'Scene ZIP saves one project locally. Extract it and double-click Play.html,',
    'or read the included project README to edit the three.js example.',
    '',
    ...(trail
      ? ['Open Walk.html to draw tracks in 3D. Trail/Source includes the two integration examples.', '']
      : []),
    ...(buildings
      ? [
          'Models/ contains ' + buildings + ' buildings with Build, Idle and Break animations.',
          'Play Build once and keep its final pose. Loop Idle, then play Break once.',
          ...(rows.some((r) => r.collection === 'Seafront')
            ? [
                'Seafront clips carry event times in seconds in the glTF animation extras.events.',
                'Build marks seal and ready. Break marks crack and clear. Idle loops every four seconds.',
                'Start Break at the idle seam, or blend back to the rest pose when interrupted.',
              ]
            : []),
          'Each GLB includes its textures. Particle layers are in the effect player.',
          'The mesh and texture data are CC0-1.0. The animation tracks are MIT.',
          '',
        ]
      : []),
    ...(traps.length
      ? [
          'Models/ contains ' + traps.length + ' traps. Play Trigger once for a full cycle.',
          'To wait for the player, hold the last frame of Arm. Then play Strike or Cancel.',
          'Read the contact node at hit in Trigger or Strike. Arm and Cancel deal no hits.',
          'Each clip has its own event times in seconds. Open.html includes the particles.',
          'Meshes and textures are CC0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(crossingsInPack.length
      ? [
          'Models/ contains ' + crossingsInPack.length + ' reversible crossings.',
          'Bridges use Deploy and Retract. The tram and lift use Ride and Return.',
          'Events in each GLB clip are in seconds. Hold the last frame.',
          'Close the path on signal. Open it only after Deploy reaches ready.',
          'Use landing for the rider. Attach at depart and detach at arrive.',
          'Open.html includes particles. Meshes and textures are CC0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(tiers.length
      ? [
          'Models/ contains ' + tiers.length + ' upgradeable buildings.',
          'The GLB starts at the first tier. Build plays the initial placement.',
          'Play Upgrade once. Clamp at the end to keep the higher tier.',
          'Read seconds from animation.extras.events. Apply the tier change at ready.',
          'Use the power_socket node at power for the flash. Open.html includes particles.',
          'Meshes and textures are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(foodStands.length
      ? [
          'Models/ includes ' + foodStands.length + ' festival food stands.',
          'Build each stand once. Play Cook, then hold the last frame.',
          'Play Serve when a customer takes the order. Use the moving pickup node at collect.',
          'The GLB stores cue times in seconds in animation.extras.events.',
          'After Serve you can play Cook again. Open.html includes the particles.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(targets.length
      ? [
          'Models/ includes ' + targets.length + ' clockwork targets.',
          'Loop Patrol. Aim at the world position of the child named bullseye.',
          'When a shot lands, play Hit once. Return to Patrol at the end of Hit.',
          'Hit stores contact, accent and recovered in animation.extras.events in seconds.',
          'Open.html adds the impact particles. The GLBs contain the moving parts.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(towers.length
      ? [
          'Models/ includes ' + towers.length + ' towers. Their default pose is armed.',
          'Play Build once to assemble the tower. Play Fire for each shot.',
          'Read release in animation.extras.events. Times are seconds from the start of Fire.',
          'At release, use the world position of the muzzle node. Its local +Z points out.',
          'In the oak model, hide acorn if you replace that projectile with your own.',
          'Fire ends at ready and returns to the armed pose. Open.html includes the particles.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(mechanisms.length
      ? [
          'Models/ includes ' + mechanisms.length + ' puzzle mechanisms with Activate and Reset clips.',
          'Start in the idle pose. Play Activate once and hold the last frame. Use Reset to return.',
          'Read extras.events on each animation. All times are in seconds.',
          'Activate marks touch, trigger and ready. Wait for ready before opening the door collider.',
          'Reset marks retract, release and idle. Block the doorway before starting Reset.',
          'To reverse in motion, start the opposite clip at its duration minus the elapsed time.',
          'Each GLB embeds its textures. Open.html also plays the particles.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(stalls.length
      ? [
          'Models/ includes ' + stalls.length + ' folding buildings with Deploy and Pack clips.',
          'Place the base on the ground. Play either clip once and hold its final pose.',
          'Read times in seconds from each animation in the glTF JSON at extras.events.',
          'Deploy marks release, brace and ready. Pack marks close, fold and packed.',
          'Open.html adds sparks and ground rings. The GLB files embed the textures.',
          'Meshes and textures are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(props.length
      ? [
          'Models/ includes ' + props.length + ' props with an Open animation.',
          'Place the base on the ground. Play once and hold the last frame.',
          'Read unlock, release and accent in seconds from animations[0].extras.events.',
          'Open.html adds the particles. The GLBs hold all rigid parts and textures.',
          'Meshes and textures are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(timber.length
      ? [
          'Models/ includes ' + timber.length + ' trees with a Fell animation.',
          'Place the trunk at the origin and turn local +X toward the landing.',
          'Read cut, brush and land times from animations[0].extras.events in seconds.',
          'Play once and hold the last frame. The stump is a separate node named root.',
          'Open.html adds the wood chips, foliage and dust. The GLBs embed their textures.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    ...(animals.length
      ? [
          'Models/ includes ' + animals.length + ' animated wildlife models.',
          'Play Takeoff once to scatter the whole group, or loop Fly for a single animal.',
          'Fly stays centred and faces +Z. Move the model along your own path.',
          'Use Open.html for the effect with particles. The GLBs embed their textures.',
          'Mesh and texture data are CC0-1.0. Animation tracks are MIT.',
          '',
        ]
      : []),
    'Copy link gives you a public URL with the selected effect and palette.',
    'Source and feedback links open GitHub and need a connection.',
    'Recorded previews show the default element when WebGL is unavailable.',
    '',
    'These studies are in review. Art selection and cross-engine checks are pending.',
    'See licenses/ for the MIT license and third-party notices. Individual exports',
    'also include the asset provenance records.',
    'https://github.com/tavlei/tavlei-fx',
    '',
  ].join('\n'),
);
writeFileSync(out, zipSync(tree, { level: 5, mtime: new Date(2026, 0, 1, 0, 0, 0) }), { flag: 'wx' });
console.log('Built', out, statSync(out).size, 'bytes,', rows.length, 'studies,', paletteCount, 'palettes');
