# Search and preview 3D game effects

Run `npm ci` at the repository root with Node.js 22.23 or later. Build and verify the hosted search, player, catalog and arena.

```sh
npm run catalog:pages
npm run impact:pages
npm run flight:pages
npm run test:impact
npm run test:flight
node scripts/build-embed.mjs
node scripts/arena-pages.mjs
node scripts/check-home.mjs
node scripts/check-press.mjs
node scripts/check-embed.mjs
```

The check opens a local build under a URL prefix and verifies motion preferences, playback, keyboard controls, share links and recipe copying.

Serve `out/arena-pages/` as the root with `out/embed/` at `/embed/` and `out/catalog/` at `/catalog/`. Copy `out/catalog/llms.txt` to the root for agent discovery. Keep the JSON index, schemas and individual responses under `catalog/`. Copy the built [projectile](../impact), [wings](../flight), [model break](../break), [footprints](../footfalls), [tree fall](../timber), [owl gate](../gate) and [lead shot](../range) examples from `out/guides/` into `guides/`. Keep the separately published draft gallery and React demo in place. Use `PREVIEWS=/path/to/preview node scripts/check-home.mjs` to test the gallery thumbnails against a real build. The default test substitutes the local mark for those six external images. For layout screenshots set `VISUAL=1`.

The selector in the preview lists the available style and element pairs for that effect. Changing one updates the player, both code examples and the agent task. **Copy effect link** preserves the effect, style, element, engine and selected gameplay event. Search text, incoming campaign parameters and fragments stay out of the copied URL.

## Place an effect at a game event

Search for **ice nova on landing**. The event selector beside the engine should read **On landing**. The call now uses the ground contact from your game. Change to **On hit** to use a hit point or **No event** to go back to the sample coordinates. A different event changes the code and the task. The preview stays in the same test scene.

The home page recognizes explicit event phrases in English, Russian, Chinese and Japanese. Try **ледяное кольцо при приземлении**, **落地时出现冰环** or **着地時に氷の輪**. Choose an event manually if a phrase is ambiguous. The task uses a fixed set of triggers and variable names, so words typed into the search box never become code or instructions.

## Place an effect on a model

Choose three.js and **Place on model** to carry the current selection and event to the [placement example](../place). This option appears for world effects on the website. Screen overlays stay in the regular viewer.

## Download one three.js effect

Choose a match, switch to three.js and select **Download .mjs**. Only that request fetches the module template and the files needed to package the effect. Open the downloaded file for a working import and the selected event call, or use **Copy module task** to hand the setup to your coding agent. [Requirements and example](../../README.md#try-one-effect)

## Portable catalog

After the hosted build, run `npm run catalog:archive`, then `npm run test:catalog:archive`. Extract `out/Tavlei-FX-Catalog.zip` and open `index.html`. This edition uses the same search, effect definitions, player and code templates as the homepage. It includes a local picker grouped by role and three playable lessons on projectile timing, wing attachment and ground contact. Use an external link only for online documentation, the full site or the repository.

For an HTML5 portal, keep `index.html` at the ZIP root and allow scripts. A 1000 × 760 frame with fullscreen support works well. All local loads are relative to the entry point. The catalog uses neither form submissions nor a remote CDN. In a frame that blocks clipboard access, copy from the highlighted text instead. The share button always gives a public effect link.

The build accepts a catalog path and a new ZIP path after `--`. The check accepts the ZIP path followed by the catalog path. It verifies the packaged files and plays the extracted project offline and inside a sandboxed iframe.

## Media

The [press page](../press) links to the three gameplay events shown in its clip. It ships under `/press/` with the home build.

The silent clips and stills come from the same arena as the playable scenes. To update the media, build the offline arena first. The recorder uses Playwright Chromium and FFmpeg with libx264 and libwebp.

```sh
npm run arena:offline
node scripts/record-home.mjs
node scripts/record-home-cover.mjs
```

Set `FFMPEG` to an executable path if needed. Pass one or more scene keys to the recorder to limit the capture, for example `node scripts/record-home.mjs wings void`. The sharing card renders a frame from the authored black hole with the WebGL test rig. Rebuild it when the effect or catalog size changes. Keep the assets in `docs/media/home/`. The offline ZIP and iframe builds do not load them.
