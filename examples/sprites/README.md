# Tavlei FX · 96 sprite sheets

[Open the gallery](https://tavlei.github.io/tavlei-fx/sprites/) or [download the full ZIP](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Sprites.zip).

## Play and import

Extract the archive and open **Open.html** in a browser. The gallery runs from disk, even offline. Pick a sprite, then click or tap on the landscape to place extra copies. Choose Grid to inspect transparent edges or drag the playhead to step through all 36 frames.

In each `sheets/<name>/` folder, keep `effect.png` and `effect.json` together. Each 1536 × 1536 PNG has 36 transparent 256 × 256 tiles, read left to right from the top. The JSON hash maps each frame to its pixel rectangle and duration in milliseconds. No padding or trimming is used. The local `Preview.html` plays the sheet on its own.

The art comes from original Tavlei FX three.js renders. The selected views cover combat, magic, healing, pickups, summoned companions, fireworks, gateways, eruptions, vortices, villages and moving devices. Some 3D studies are in review. Select **Edit in 3D** to open the current source effect in the online mixer. The included PNGs and frame maps stay usable if the original later changes.

## PixiJS 8 example

[Try several sprites together](https://tavlei.github.io/tavlei-fx/sprites/pixi/). The [online example](https://github.com/tavlei/tavlei-fx/tree/main/examples/pixi) uses the same helper as the starter and adds six keyboard shortcuts and a cache for recently used sheets.

To run the included interactive example, use Node.js 22.23 or later and npm from the extracted directory.

```sh
npm install
npm run dev
```

Open the local address printed by Vite with `/pixi.html` appended. The demo uses one texture atlas per effect and plays a new instance on each click. Inspect `pixi-demo.mjs` for placement, replay and cleanup. For an existing PixiJS project, copy the two effect files into a public directory and the helper from the ZIP root into your source folder.

```js
import { createEffect } from './pixi.mjs';

const spell = await createEffect('./sheets/summon-familiar-realistic/effect.json');
spell.position.set(240, 180);
app.stage.addChild(spell);
spell.play();
```

Use the image with normal straight alpha. The original 3D effects use lights and additive blending, so highlights look best on a dark backdrop. License information is in `LICENSE.txt` and `DEPENDENCIES.txt`.

## Build this collection from source

The repository uses the [public mixer](https://tavlei.github.io/tavlei-fx/mix/) export path. From the root, after `npm ci`, prepare all three Pages directories (`out/catalog`, `out/preview` and `out/mix`). The review index needs the studies in the selection from [the render script](https://github.com/tavlei/tavlei-fx/blob/main/scripts/render-sprites.mjs).

```sh
node scripts/render-sprites.mjs
node scripts/build-sprites.mjs
node scripts/check-sprites.mjs
```

These commands render the sheets, build the website and archive and run the gallery in a fresh browser with networking disabled. No internet connection is required for the rendering step once the inputs are present.
