# Tavlei FX for three.js

[Try a spell](https://tavlei.github.io/tavlei-fx/) · [Integration guide](https://github.com/tavlei/tavlei-fx#threejs) · [Report an issue](https://github.com/tavlei/tavlei-fx/issues/new)

In a Vite project with Node.js 22.23 or newer, install the preview directly from GitHub.

```sh
npm install three@0.187.0 https://github.com/tavlei/tavlei-fx/releases/download/v{{version}}/tavlei-fx-{{version}}.tgz
```

Add the texture plugin to your existing Vite configuration. It serves the package PNGs in development and includes the full texture set in production. The browser requests individual files on demand. Procedural effects such as the fire orb work without any file textures.

```js
// vite.config.js
import textures from 'tavlei-fx/vite'

export default { plugins: [textures] }
```

Use the existing scene, renderer and camera. Pass three.js objects or world positions for the two endpoints.

```js
import { createFx } from 'tavlei-fx/game'

const fx = createFx({ scene, renderer, camera })
fx.play('projectile/orb:fire', { from: [-1, 1, 0], to: [1, 1, 0] })
  .onHit(({ position }) => fx.play('aoe/blizzard:ice', { at: position }))
```

Call `fx.update(dt)` once per frame, with seconds since the last frame, before rendering. Call `fx.dispose()` when leaving the scene. For a smaller build with only selected effects and PNGs, use a [standalone starter](https://github.com/tavlei/tavlei-fx#start-a-standalone-threejs-demo).

The package includes the full preview registry, game and advanced entry points, and PNG provenance records. Its private flag prevents accidental registry publication. It installs from the archive without an account. The code uses the MIT license. Zod's license is in ZOD-LICENSE.txt.
