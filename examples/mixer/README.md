# Effect mixer

[Open the Svelte mixer](https://tavlei.github.io/tavlei-fx/mix/) and choose **Frost duel**. Drag the shockwave bar until the ring starts when the orb arrives. Select the orb track, change the palette and scrub through the same second. **Undo** restores the previous edit.

- Combine up to six layers. Start time uses seconds. X and Y are offsets in metres from the normal rig anchors.
- Click an eye to hide a track while keeping the other layers at their original times. Use the left and right arrow keys on a bar to move it by a tenth of a second. Number fields accept hundredths.
- Short shots play once. Loops run to the end of the longest track. Compound effects also receive one hit halfway through their first cycle. The playback speed menu changes the preview rate.
- **Copy link** saves the setting and current tracks in the URL, including hidden layers. No account is needed. **Download ZIP** creates a project in the browser. Draft links depend on the studies still being available during review.

[![An orb changes from ice to fire and moves along the timeline. Two more presets show a windmill and a winged mage.](https://tavlei.github.io/tavlei-fx/mixer.gif)](https://tavlei.github.io/tavlei-fx/mix/?preset=frost%20duel)

## Export a transparent sprite sheet

Turn the camera to the angle you want. Choose **Sprites** in the toolbar or the four-square icon on a phone. Only visible layers enter the PNG. The stage and actors stay out of the image. Check the crop against a light or dark background. If an edge is clipped, close the dialog, zoom out and try again.

**Save GIF** makes a looping animation at the selected frame size, including the current angle and timing. Choose **Light** for a light background. **Grid** and **Dark** export on dark gray. The encoder fits the timing to whole hundredths of a second. Very short clips combine samples to keep frame delays at 20 ms or longer. All encoding happens in your browser.

Choose 16, 36 or 64 frames. Each square cell is 128, 256 or 512 pixels, up to 2048 pixels per side for the sheet. **Save sprites** gives you `effect.png`, `effect.json`, a helper for [PixiJS 8 animated sprites](https://pixijs.download/release/docs/scene.AnimatedSprite.html) named `pixi.mjs`, a local `Preview.html` and license notes. To play the sheet in PixiJS, copy both asset files to your public sprites directory and the helper to your game.

```js
import { createEffect } from './pixi.mjs';

const spell = await createEffect('./sprites/effect.json');
spell.position.set(180, 240);
app.stage.addChild(spell);
spell.play();
```

The PNG uses straight alpha. When additive light exceeds the original alpha, the exporter raises the alpha to preserve colour over black. A single RGBA layer can only approximate the original glow on brighter backgrounds. Effects that distort a 3D scene lose that interaction in the flat image.

## Use the project

Unzip your download and open `Play.html` in a WebGL 2 browser for offline playback. The snapshot includes the player, the scene, all selected effects and the required textures and models.

The same ZIP contains an editable Svelte 5 and Vite project. Run these commands with Node.js 22.23 or newer and npm.

```sh
npm install
npm run dev
npm run build
```

Edit `score.json` for the timing or placement. Each layer stores a complete FXIR definition. The scene options are `studio`, `harbor`, `mage` and `duel`. Copy `Player.svelte`, `engine.js`, `score.json` and the contents of `public/assets` into an existing Svelte project with three.js and three.quarks. Preserve the directory structure under the public assets folder. Keep the license and provenance files.

```svelte
<script>
  import Player from './Player.svelte';
  import score from './score.json';
</script>

<Player {score} />
```

## How the editor works

Svelte stores small immutable layer descriptions and undo history. Only the current composition loads the required FXIR and meshes. A player owns one renderer and advances each visible effect in fixed 1/60 s steps. When the playhead crosses a layer's start in reverse, that layer resets. Replaying from the same seed recovers the earlier pose. The editor, the HTML snapshot and the exported component share this code path.

## Build and verify the mixer

From the repository root, run `npm ci` and `npm run mix:build`. Serve `out/mix/` next to the [catalog](../../site) at `out/catalog/` and optionally the [review gallery](../previews) at `out/preview/`. Only the main catalog is required. The main library index comes from the compiled definitions, and reviewed studies are discovered from the gallery index.

```sh
node --test examples/mixer/mix.test.mjs
node scripts/check-mixer.mjs out
```

The browser checks exercise keyboard and pointer controls, timing edits, link restoration, reduced motion, narrow viewports and an actual exported ZIP with the network disabled. Pass an extra output directory to keep that ZIP's extracted Svelte project.
