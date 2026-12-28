# Break a moving model in three.js

[Watch the sails](https://tavlei.github.io/tavlei-fx/guides/model-break/?model=windmill&at=1.50&frame=hit). The blue dot marks the same blade on both sides. Choose **Before hit**, then **On hit**. Change the time or compare the moving gate, telescope and lantern. **Play sequence** loops through idle, the hit, destruction and rebuilding.

If you opened the offline kit, extract it first and launch `Open.html` in a WebGL 2 browser. Keep the other files beside it. The models, lesson and code are local. Shared links open the web version. The four GLBs are animation studies in review. They are separate from the main effect catalog.

## In a game

Copy `shatter.mjs` beside your application code. Put the chosen file from `Models/` at the root of your served assets. Copy the example from the guide and use its `addBuilding` function in a three.js scene.

```js
const mill = await addBuilding(scene)
mill.root.position.set(2, 0, -5)

// Inside the game loop
mill.tick(deltaSeconds)

// When the building is destroyed
mill.destroy()

// When the plot is reused
mill.respawn()
```

The GLBs have three clips. `Build` ends in the starting pose for `Idle` and `Break`. The example starts on `Idle`. Calling `destroy` pauses that action and plays a relative copy of `Break`. Its first frame adds no translation, rotation or scale. That preserves the pose at impact. It does not simulate inertia. The three clips must use the same local coordinates, node names, scale and rest pose for this example.

The two sides share their source animation clips. Use `AnimationUtils.makeClipAdditive(clip.clone())` once when preparing the effect. It edits the tracks in place. Repeated hits are ignored until respawn. The impact pause and the dots are visual aids in the guide only.

Meshes and textures are CC0. Animation and code are MIT. Keep `LICENSE.txt` with your copies and see `three-license.txt` for the renderer. The particle layers and original FXIR are in [Landmarks](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Landmarks.zip).

## Rebuild

From the project root after `npm ci`, place the [Landmarks ZIP](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Landmarks.zip) in `out/`. The build reads its four embedded models directly. The default output is `out/guides/model-break/`.

```sh
npx playwright install chromium
npm run break:pages
npm run test:break
node scripts/build-break.mjs out/Tavlei-FX-Landmarks.zip out/Tavlei-FX-Model-Break.zip
```

Run `node scripts/record-break.mjs` between builds to refresh the poster. The offline archive contains the original guide files in `Source/`. The Node test exercises the real animation tracks at 129 different idle times per model. The browser check uses both the rendered stage and the code copied from the page.
