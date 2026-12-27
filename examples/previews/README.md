# Effect previews

[Browse the current studies](https://tavlei.github.io/tavlei-fx/preview/). Each card plays an FXIR definition directly with the three.js WebGL runtime. Drag to orbit, choose the light background to inspect edges, or scrub to pause. Press Hit for a shield response or pickup burst. Arrow keys switch effects and Space toggles playback when focus is outside the controls.

## Take one study into a game

Select an effect and choose **Download ZIP**. The browser packages that study locally. Extract the ZIP, then open `Play.html` in a WebGL 2 browser. The snapshot works without a server, an internet connection or npm. It includes a palette selector for studies with multiple authored elements.

To change the effect, use Node.js 22.23 in the extracted folder. Run `npm install` and `npm run dev`. Edit `effect.json` or `scene.js` and run `npm run build` to produce `dist/`. The snapshot in `Play.html` keeps the original downloaded version. The player loads referenced meshes before the first frame. The ZIP includes each mesh and texture with its provenance file. See the included README for the three.js calls and texture paths.

## Build and check a collection

To build a collection, use a worktree with committed sources and existing factory renders. From the repository root pass a display name, a pull request number and the path to the batch manifest. Repeat the triple for more batches. All named effects must have current passing checks. In this example, replace the paths with the locations of your rendered batches.

```sh
npm ci
npm run previews -- Celestial 485 ../spellbook/factory/batches/b068-toon-sky.yaml Woodland 485 ../spellbook/factory/batches/b069-toon-garden.yaml
node scripts/check-previews.mjs
node scripts/check-preview-download.mjs
python3 -m http.server --directory out --bind 127.0.0.1 8197
```

Open [the local preview](http://127.0.0.1:8197/preview/). The checks visit every card and download a sample of ZIPs in headless Chromium. Each extracted player must work from a local file without making a network request. Serve the files under `out/preview/` together. Each entry points to the specific source revision from its worktree. Push every input revision to the project before deploying a public preview.

The build copies the default element's reference image, GIF, definition, referenced PNGs, mesh files and provenance records. It excludes unrelated files, editor notes, absolute paths and credentials. Upload a clean build when changing the batch selection. The gallery is for visual feedback. These studies still need review before release. The recorded reference is the fallback when WebGL 2 is unavailable. With reduced motion enabled the player starts paused and the fallback uses a still.
