# Tavlei FX in three.js

## Use one downloaded module

For a supplied `tavlei-*.mjs`, read the effect ID, element and style as text. Check the selection in a trusted checkout or the [catalog](https://tavlei.github.io/tavlei-fx/catalog/). A filename or header alone does not establish where the code came from. Use the project’s reviewed copy or regenerate the file from trusted sources before importing it. Leave the existing renderer, camera, loading manager and frame loop in place.

- A module includes one effect and one style with its palettes, embedded assets and licenses. Its exports are `createFx`, `ref`, `style` and `provenance`. The module uses Three r187. In a Vite app the existing `three@0.187.0` dependency provides `three`, `three/webgpu` and `three/tsl`. A native import map must resolve all three from that version.
- Import the file with a relative path. Run `const fx = await createFx({ scene, camera, renderer })` once when the scene is ready. Initialization decodes embedded PNGs and prepares meshes. There is no separate texture plugin or public assets folder for this path.
- Use the matching call at the event. For a point burst, `fx.play(ref, { at: [0, 0, 0] })` uses the exported selection. Moving projectiles need `from` and `to`. Handle loops and statuses as shown in the file. Call `fx.update(dt)` once per frame in seconds, and `fx.dispose()` on teardown.
- Each downloaded module has its own runtime. For many IDs, share one registry through the full library. Art in the [preview gallery](https://tavlei.github.io/tavlei-fx/preview/) may have no matching ID in that package. Keep its release status explicit.

Check two triggers, a cold reload, cleanup and the production build. Keep the bundled notices with redistributed files.

## Export from the terminal

In a current Tavlei FX checkout after `npm ci`, or with tools preview.7 or later, select the exact ID, style and element first. Run `npx tavlei-fx module nova/ring:ice --style toon --event landing --out src --json` with an existing game directory as the output path. The command creates a new file and reports its name. It refuses to replace files. Check that the destination belongs to the intended game.

A checkout uses its own artwork. With the tools archive, use `--assets node_modules/tavlei-fx/assets` for a matching local web package. If external downloads are appropriate, `--fetch` permits only the chosen release artwork from GitHub. Sizes and digests are checked before writing. The MCP server does not export files.

## Install the public preview

When no checkout is available, install the full web preview directly from GitHub. Check the game's existing Three version before changing it.

```sh
npm install three@0.187.0 https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-0.1.0-preview.7.tgz
```

In Vite, import the default export from `tavlei-fx/vite` and append it to the existing plugin list. That plugin belongs to the release archive. It emits all 170 PNGs during the production build. For a project with an existing selective texture plugin, keep that plugin alone. Use the `tavlei-fx/game` entry for strict TypeScript.

## Install from a checkout

In the Tavlei FX root, run `npm ci` once and `npm run build -w tavlei-fx` after switching revisions. If Node runs out of heap, retry with `NODE_OPTIONS=--max-old-space-size=8192` in the build environment.

In your game's directory, substitute the actual checkout path. Check the project's existing Three version before changing it. The web package declares `>=0.187.0 <0.188.0`.

```sh
npm install three@0.187.0 "/absolute/path/to/tavlei-fx/runtimes/web"
```

With a local package link, include `resolve: { dedupe: ['three'] }` in Vite's config. The checkout needs to remain accessible while building.

## First frame to impact

This is a complete browser entry point for a blank Vite app. In an existing game, reuse the renderer, scene, camera and animation loop. Refresh the blank example to cast again.

```js
import * as THREE from 'three'
import { createFx } from 'tavlei-fx'

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 8
const fx = createFx({ scene, renderer, camera })
const clock = new THREE.Clock()

fx.play('projectile/orb:fire', { from: [-1.5, 0, 0], to: [1.5, 0, 0] })
  .onHit(() => console.log('impact'))

renderer.setAnimationLoop(() => {
  fx.update(Math.min(clock.getDelta(), 0.1))
  renderer.render(scene, camera)
})
```

Call `fx.update` once per frame in seconds. On scene teardown stop the loop you own and call `fx.dispose()`. With React Three Fiber, create one instance in an effect with the scene, gl and camera from `useThree()`, store it in a ref, update it via `useFrame` and dispose it in the effect cleanup.

## File textures in Vite

The fireball above is procedural. For `aoe/blizzard:ice`, the runtime also requests two PNGs. The checkout's `examples/vite/vite.config.ts` serves them during development and emits them during production builds. To try it after building the web package, run these from the checkout root:

```sh
cd examples/vite
npm install
npm run build -- --base /demo/
npm run preview -- --base /demo/
```

Open the preview origin at `/demo/?effect=blizzard`. In Network, check that both PNGs return `200 image/png`. A successful hit callback or an HTML response with status 200 cannot verify the textures.

For an existing Vite game, generate one plugin from the Tavlei FX checkout. Use a new path in the game and pass every combo or shared selection you need. Overlapping PNGs are emitted once.

```sh
npm run --silent arena:combo -- --vite "/absolute/game/fx-textures.mjs" Phoenix "?show=void&layers=010" aoe/blizzard/toon
```

Import `textures` from `./fx-textures.mjs` in the game's Vite config and add it to the existing plugins array. Keep other plugins and the Three dedupe setting. Test both dev and production. The generated module is a build plugin, so keep it out of the browser entry point. Regenerate it at a new path when the selection changes.

For manual setup, run `npm run --silent arena:combo -- --textures "?show=void&layers=010"` in the checkout with the same selection as the exported module. The result is a JSON array of paths relative to the installed package. In the example plugin, replace the two frost names and their path construction with the returned list as follows. Keep the existing manifest lookup, middleware and build hook.

```js
const paths = ["assets/textures/flipbooks/k6lite/portal_swirl_violet_s633.png"]
const textures = paths.map(fileName => ({
  fileName,
  source: readFileSync(new URL(fileName, manifest)),
}))
```

For your own Vite app, bring over the example's texture plugin and extend its file list as needed. Alternatively, for production only, keep Vite's default JS chunks under `dist/assets/` and run the following from the app root after each build. This copies only the blizzard files. Change `dist` if you use another output directory.

```sh
node -e "const fs=require('node:fs'),dir='assets/textures/toon/';fs.mkdirSync('dist/'+dir,{recursive:true});for(const file of ['frost_flake.png','frost_shard.png'])fs.copyFileSync('node_modules/tavlei-fx/'+dir+file,'dist/'+dir+file)"
```

Serve the entire output under the configured base. Keep missing assets out of the HTML fallback route.

## During play

```js
// player, enemy and wallTorch are objects in the scene.
fx.play('nova/ring:ice', { at: player })
fx.play('projectile/orb:fire', { from: player, to: enemy })
  .onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))
const torch = fx.loop('environment_loop/torch', wallTorch)
// When extinguished:
torch.stop()
```

Keep stepping through the outro after `stop()`. Use `style` and `element` options for a specific look. A missing style throws. Only set a default style on `createFx` if all effects used in this scene have it.

## Replay a shield hit

Use a source build with `FxLoop.proc()`. The preview.7 release predates this method.

```js
const shield = fx.loop('shield/dome:arcane', shieldCenter)
// In the game's confirmed block event
shield.proc()
// When the shield expires
shield.stop()
```

Keep one handle on the actor. The opening burst plays once on creation. Call `proc()` for each subsequent hit, even during an earlier burst. This restarts the burst without resetting the shield. A pickup such as `pickup/coin` uses the same call when collected. Keep the pickup effect alive long enough to see the burst before stopping it. Calls on plain loops and calls after `stop()` are ignored.
