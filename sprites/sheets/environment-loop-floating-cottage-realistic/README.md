# Tavlei FX · Sprite sheet

Use effect.png as an RGBA image. Each cell is 256 × 256 pixels. The rows run left to right, from the top left. There are 36 frames over 4.000 seconds, about 9.000 fps.

Load effect.json as a JSON hash atlas or cut the PNG into 6 columns and 6 rows. Frame names run from fx_000 to fx_035. Use nearest or clamped sampling at tile edges.

With PixiJS 8, copy effect.png and effect.json to your public sprites directory. Import createEffect from the included pixi.mjs file. After the app has initialized, use the following snippet.

```js
import { createEffect } from './pixi.mjs';
const sprite = await createEffect('./sprites/effect.json');
sprite.position.set(app.screen.width / 2, app.screen.height / 2);
app.stage.addChild(sprite);
sprite.play();
```

The rendered sprites have straight alpha. Light is baked for a dark background. The original additive blend and background-dependent refraction cannot always be reproduced in one RGBA layer.

[Edit the mix](https://tavlei.github.io/tavlei-fx/mix/?stage=studio&fx=environment_loop/floating_cottage/realistic,arcane,0,0,0,0)

- environment_loop/floating_cottage/realistic (arcane) · draft #499

Generated locally by the [Tavlei FX mixer](https://github.com/tavlei/tavlei-fx/tree/main/examples/mixer). See LICENSE.txt and DEPENDENCIES.txt.
