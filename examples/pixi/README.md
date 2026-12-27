# PixiJS 8 spell stage

[Play the stage](https://tavlei.github.io/tavlei-fx/sprites/pixi/) · [Download all 96 sheets and a small starter](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Sprites.zip)

Pick a set, then use keys 1–6 or select a card. Tap the landscape to start another copy. **Play trio** runs three different sheets together. **Loop trio** repeats them when the last cast ends. **Clear** or Escape stops them all. The player respects reduced motion on first load. The fps label is the average frame rate of the selected animation, independent of the display refresh rate.

## Put one effect in a game

The starter archive contains a small Vite app at `pixi.html`. Run `npm install` and `npm run dev` in the extracted folder. Or copy `pixi.mjs` into your project and put an effect folder under your static assets. After initializing the PixiJS 8 application, start a cast with this snippet.

```js
import { createEffect } from './pixi.mjs';

const owl = await createEffect('./sheets/summon-snowy-owl-realistic/effect.json');
owl.position.set(320, 200);
owl.loop = false;
owl.onComplete = () => owl.destroy();
app.stage.addChild(owl);
owl.play();
```

The JSON and PNG need to stay together. The helper orders frames with `data.animations.effect`. Each frame carries its own duration in milliseconds. Two clips with 36 frames can have very different playback speeds. Frame names repeat across sheets, so the helper passes the atlas URL as `data.cachePrefix` to `Assets.load`.

## Inspect the interactive example

[stage.mjs](stage.mjs) adds the landscape, sixteen sets of six cards, a shared loader and independent playheads. Its timer schedules the next trio after the last visible cast finishes. The loader limits new instances to 16, including requests in flight. Clearing the stage changes a counter. When an older request resolves, the player discards the new sprite before it can appear. Once a group is idle, only eight recently used sheets remain cached.

The scene uses the original [procedural backdrop](../sprites/valley.js). Its opaque Canvas layer sits under a transparent PixiJS WebGL canvas. To run just the [Canvas version](https://tavlei.github.io/tavlei-fx/sprites/), extract the starter ZIP and open `Open.html` without a server.

## Build and test the hosted stage

Use Node.js 22.23+ and npm. From the repository root, run `npm ci`. Prepare `out/sprites` with [the sprite build](../sprites#build-this-collection-from-source) or use the pre-rendered ZIP downloaded above.

```sh
node scripts/check-sprites.mjs out/Tavlei-FX-96-Sprites.zip out/offpack
npm install --prefix out/offpack/Tavlei-FX-Sprites
node scripts/build-sprites.mjs out/offpack/Tavlei-FX-Sprites out/preview-pack.zip
node scripts/build-pixi.mjs out/offpack/Tavlei-FX-Sprites
node scripts/check-pixi.mjs out/offpack/Tavlei-FX-Sprites
```

Serve the extracted sprite folder at `/sprites/` with any static server. The example is under `/sprites/pixi/`. The build uses the kit’s pinned PixiJS version and writes notices for its bundled dependencies. It leaves the three.js runtime and its dependency graph unchanged.
