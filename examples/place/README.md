# Place a three.js effect on a GLB

[Try a homing missile](https://tavlei.github.io/tavlei-fx/place/) or [place an ice ring on landing](https://tavlei.github.io/tavlei-fx/place/?fx=nova%2Fring%2Ftoon&element=ice&event=landing). On the [search page](https://tavlei.github.io/tavlei-fx/) or an effect page in the catalog, choose three.js and **Place on model**. Screen overlays stay in the regular viewer.

1. Pick a mechanism on the animated windmill. For the missile, choose **B** and click a blade. Drag to orbit. **Fit** restores the camera.
2. Pick **A** to move the launch point. A click on the grid places a point at ground level, relative to the root of the model. For a single attachment, edit **Position** instead. The fields are local XYZ offsets.
3. Try another effect or palette. The selector has six examples plus your current selection. An explicit event like **On landing** captures a world point on playback. The homing missile keeps its live target.
4. Choose **Download windmill project**. Extract the ZIP, run `npm install` and `npm run dev` with Node.js 22.23 or later and open the local Vite address. The project includes the Landmarks preview mill, the attachment, an effect module and a small game loop.

## Your own asset

**Open local GLB** reads a single self-contained GLB 2.0 with uncompressed geometry and embedded PNG or JPEG textures. The viewer accepts files up to 32 MiB and checks geometry, texture and hierarchy limits. Use the original scale of your scene. The example shows a local model in its rest pose. Skinning and morph deformation can move vertices away from the selected rigid transform.

The viewer preloads its sample, public definitions and export templates before enabling the file picker. Then a second Content Security Policy limits resource loads to local blobs and inline image data. The GLB loader has a separate loading manager. It rejects non-blob URLs. Reload to discard the current selection. No model data goes into URLs, storage or network requests. The attachment code and agent task include child indices and coordinates. Inspect that text before sharing it.

For local models the ZIP contains the effect, `attachment.mjs`, setup notes and license. Your model stays separate. Load the same scene with GLTFLoader from three.js r187. Keep the child order from the original import. Renaming a part is fine. If the model hierarchy changes, pick the attachment again.

Use the module in the ZIP or your existing Tavlei FX instance with the chosen definition. The exported attachment adds one or two empty objects to your model. Wire the returned methods into the corresponding game events.

```js
import { attachEffect } from './attachment.mjs'

const effect = attachEffect(gltf.scene, fx)

// On a game event
effect.play()

// Each frame after the scene animation
fx.update(deltaSeconds)

// On removal
effect.dispose()
```

Keep damage, sounds and collisions in your game. Call `effect.stop()` to end a loop or remove a status. When the scene that owns the runtime unloads, call `fx.dispose()` too.

## Build and test

Run `npm ci`, build the [hosted catalog](../../site) and build the [model break guide](../break). The example reads the existing `guides/model-break/Models/windmill.glb`. Keep these folders next to `place/` under one URL prefix.

```sh
node --import tsx --test examples/place/anchors.test.mjs
node scripts/build-place.mjs
node scripts/check-place.mjs
node scripts/check-place.mjs --webkit
```

The unit tests compare preview arguments and exported calls for every supported palette and event. Browser tests check local file handling, camera gestures and the output of exported JavaScript in a separate three.js project. Use `node scripts/record-place.mjs` after a build to update the cover. Rebuild once to include the new image.
