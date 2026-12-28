# One print per step

[Draw a trail](https://tavlei.github.io/tavlei-fx/guides/footfalls/) · [Get the offline kit](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Footfalls.zip) · [Review the four effects](https://github.com/tavlei/tavlei-fx/pull/546)

Extract the ZIP first. Open **Walk.html** in a WebGL 2 browser. It reads the four studies from the same files as **Open.html**, so keep the folders together. Click to plant one print, drag to make a path or use Step to advance the automatic walk. Drawing holds the trail between gestures. Play resumes a paused walk. Restart restores the automatic path.

## three.js

In **Open.html**, select a print, choose **Download ZIP** and extract that project. It contains a standalone player and a Vite example with `runtime.js`, `effect.json` and the matching assets. Use the setup in `scene.js` to resolve the assets and await `preloadMeshes(effect)` before the first contact. The four studies have no built-in IDs in the released package.

Copy `contact.mjs` next to `runtime.js`. After loading the effect, pass a ground hit and the character’s horizontal forward vector to `land`. The demo uses 0.32 metres per effect unit. Adapt the units to your game.

```js
import { playFx } from './runtime.js';
import effect from './effect.json';
import { land } from './contact.mjs';

const marks = new Set();
function onPlant(scene, hit, forward) {
  marks.add(land(playFx, scene, effect, hit.point, forward));
}

function update(dt) {
  for (const mark of marks) {
    mark.step(dt);
    if (mark.done) {
      marks.delete(mark);
      mark.dispose();
    }
  }
}
```

On teardown, dispose any marks that are still visible. The player in `stage.js` reuses finished instances with `reset`. Its main loop advances in increments of 1/60 second and skips time while the page is hidden. If the character has no contact events, use `walker` from `stride.mjs` instead. Feed it horizontal ground positions in metres. Pass each returned point to a ground raycast and use the direction `{ x: point.ux, z: point.uz }`. Call `reset()` after a teleport.

## Unity 6 URP

`FootContact.cs` plays the earth step already in the Unity preview. Attach it to the Animator, choose only walkable layers for Ground and assign one Transform at each sole. Place a Step event on each contact frame with an integer argument of 0 for the left foot or 1 for the right. If both animation clips in a blend fire the same contact, use the dominant clip or a per-foot cooldown.

## Rebuild from the repository

The repository copy of this example imports the library and the preview player. The ZIP includes the example sources for inspection and the compiled player for offline use. Start with a checkout of main after `npm ci` and an adjacent checkout of the [Footfalls branch](https://github.com/tavlei/tavlei-fx/pull/546) with its checked WebGL renders.

```sh
npm run previews -- Footfalls 546 ../footfalls/factory/batches/b129-toon-footfalls.yaml
node scripts/build-footfalls.mjs
node scripts/check-footfalls.mjs --cover
node scripts/build-footfalls.mjs
node scripts/export-collection.mjs out/preview out/Tavlei-FX-Footfalls.zip
node --test scripts/footfalls.test.mjs
node scripts/check-footfalls.mjs out/Tavlei-FX-Footfalls.zip
node scripts/check-collection.mjs out/Tavlei-FX-Footfalls.zip out/preview --all
```

New ZIP names are required for repeat exports. The collector refuses to overwrite an existing archive.
