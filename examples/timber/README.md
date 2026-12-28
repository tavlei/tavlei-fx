# Aim a falling tree in three.js

[Open the example](https://tavlei.github.io/tavlei-fx/guides/tree-fall/) or [download the lesson](https://tavlei.github.io/tavlei-fx/guides/tree-fall/Tavlei-FX-Tree-Fall.zip). Extract the ZIP and open `Open.html`. The four embedded GLBs load without a server. The game example requires WebGL 2.

Choose a tree, tap or drag on the clearing and press **Fell tree**. The ring marks the point where the upper crown will touch the ground. Use **Direction** with arrow keys for fine adjustments. Select a contact to freeze the pose, or copy a link to the current frame.

## Connect the clip to gameplay

Copy `fell.mjs` and one file from `Models/` into your game. The default pose is upright. Use a fresh scene for each tree, for example with `gltf.scene.clone(true)` and a shared animation clip. This example uses three.js 0.187.0.

```js
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { fellTree } from './fell.mjs'

const apple = await new GLTFLoader().loadAsync('./Models/apple.glb')
const base = new THREE.Vector3(0, 0, 0)
const target = new THREE.Vector3(3, 0, 1)
const tree = fellTree(THREE, apple, base, target)
scene.add(tree.heading)

// Call this from the existing game loop after the chop.
function advanceTree(dt) {
  tree.update(dt, (event, seconds) => console.log(event, seconds))
}
```

Use level ground. The helper turns +X toward the target in the XZ plane. Setting identical horizontal coordinates keeps the default bearing. The crown is asymmetric, so the first contact can be slightly to one side of that line. The interactive example measures the lowest vertex and corrects for that lateral offset when you point at the ground.

The `Fell` clip stores `cut`, `brush` and `land` under `extras.events`. GLTFLoader makes them available on `clip.userData.events`. Test an update that jumps across both ground contacts. Each event should fire once. When you remove the tree, call `tree.dispose()` to detach it, clear its mixer and restore the upright pose for reuse. Only release shared geometry, textures and materials after their last use.

The GLB contains rigid parts, pigments and animation tracks. The example adds deterministic debris with instanced meshes. The full [Woodcut studies](https://tavlei.github.io/tavlei-fx/preview/?set=Woodcut) also include the original particle definitions. They are awaiting selection and cross-engine checks.

## Rebuild from the repository

Run `npm ci` and download [Woodcut](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Woodcut.zip) to `out/Tavlei-FX-Woodcut.zip`. Use a fresh filename for the lesson archive.

```sh
node scripts/build-timber.mjs out/Tavlei-FX-Woodcut.zip out/Tavlei-FX-Tree-Fall.zip
node scripts/check-timber.mjs out/Tavlei-FX-Tree-Fall.zip
```

The browser build goes to `out/guides/tree-fall/`. Refresh the stills with `node scripts/record-timber.mjs` using the same input archive.

Models and textures are CC0-1.0. Animation tracks and example code are MIT. See `LICENSE.txt` and `three-license.txt` in the download.
