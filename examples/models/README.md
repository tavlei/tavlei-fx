# Tavlei FX animated models

A preview collection from [Tavlei FX](https://github.com/tavlei/tavlei-fx), an open-source 3D game effects library for coding agents. The library targets three.js and Unity 6 URP. These GLBs are separate studies under review. They do not certify engine parity.

Unzip the whole folder and open `Open.html`. No server, installation or account is needed. On the web, use [the model browser](https://tavlei.github.io/tavlei-fx/models/). The browser starts paused. Pick a model, select a clip, then play it or use the timeline. Press a named event to inspect its exact frame. On models with an attachment point, enable the marker to read its world coordinates in the preview scene. The frame link always opens the hosted version.

## Take a model into your game

Copy any file from `Models/` into a glTF 2.0 importer that supports animation. Each binary embeds its meshes and textures. Some materials use `KHR_materials_unlit`. Keep the node names. Shaders and particles from the original studies are available from the VFX preview links. They are separate from the GLB.

For three.js, put `pose.mjs` beside `Models/` in your project with the `three` package installed. Import `showPose` from that module, call `await showPose(scene)` and render the scene. The returned action starts paused. To play from the start, call `action.reset().play()` and advance the mixer by delta seconds on every frame. To show a different pose, copy a fresh module from the player.

## Find clips without a browser

`models.json` contains the filenames, SHA-256 hashes, clip durations and events in seconds, socket names, search aliases and links to the original effect sources. Each entry also has a direct `gzip` URL. Decompress the response once if it starts with gzip magic bytes (1f 8b). The byte count and SHA-256 identify the uncompressed GLB. Names are case sensitive in the model. The finder accepts case-insensitive terms. With Node.js 20 or later, run these commands in the extracted directory.

```sh
node find.mjs Fire muzzle
node find.mjs мельница
node find.mjs windmill --json
node find.mjs --check
```

Each filter word must match the same model. `--check` compares the selected GLBs to the bundled index. A search with no results exits with status 1. You can keep only `Models/` and the index if you do not need the interactive browser. The `Viewer/` scripts contain local copies for browsers that cannot fetch GLBs from disk.

## Licenses

- Meshes and textures are CC0 1.0. See `provenance.json` for the input asset records.
- Animation and Tavlei FX code are MIT. Keep `LICENSE.txt` with redistributed animation and code.
- The bundled player uses three.js under MIT. See `three-license.txt`.

The build script and source live in [tavlei/tavlei-fx](https://github.com/tavlei/tavlei-fx/tree/main/examples/models). Run `node scripts/build-models.mjs path/to/preview` from the repository root after `npm ci`, using a published preview directory with its data, assets and thumbnails. The output goes to `out/models/`.
