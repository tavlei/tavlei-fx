# Tavlei FX catalog

[Open the catalog](https://tavlei.github.io/tavlei-fx/catalog/). Each effect has a link you can share, a WebGL viewer, and a downloadable project. To play a download offline, extract the ZIP and open `Play.html`. To edit it, follow the README in the ZIP. The page shows only the styles and elements supported by that effect.

## Use one effect in a three.js game

With three.js selected, choose **Download .mjs**. The file includes one style, its palettes and assets, and the animation runtime. Your game provides Three r187. The selected event appears in the example at the top. Copy the module task after downloading to hand it to an agent. [Try the landing example](../README.md#try-one-effect)

After publishing to a local build directory, run `node scripts/check-effect-module.mjs out/catalog` from the repository root. Pass the full preview folder as a second argument to include the animated chest. Add `--webkit` to test WebKit. The test loads each download in a fresh game page with only Three available.

## Read one effect as JSON

For a known ID, request `en/effects/{role}/{variant}/index.json` under the [catalog](https://tavlei.github.io/tavlei-fx/catalog/). A plain GET works without a project, API key or MCP server. For example, to preview a fire orb and inspect its Unity C# call, run this in a browser console or Node.js with `fetch`.

```js
const response = await fetch('https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.json')
if (!response.ok) throw Error('Effect unavailable: ' + response.status)
const effect = await response.json()
if (effect.version !== 1) throw Error('Unsupported catalog version')
const style = effect.variants.find(v => v.style === 'toon')
const fire = style?.examples.find(e => e.element === 'fire')
if (!fire) throw Error('No toon fire orb on this revision')
console.log(fire.preview, fire.unity.source)
```

- The [effect index](https://tavlei.github.io/tavlei-fx/catalog/index.json) lists available IDs, their detail URLs and the palettes for each style. For a phrase search, the skill, CLI and MCP server support localized matches. The repository’s root `catalog.json` also tracks planned combinations. Use the hosted index to check availability.
- Each detail response includes aliases in four languages, source links and variants. Each variant describes its lifecycle, attachment, authored performance target, default element, poster and FXIR. The poster shows the default element. A performance target is an authoring hint. Measure the cost in your game.
- `variant.assets` lists texture and mesh paths, URLs and provenance records. The paths are relative to the catalog directory. A versioned runtime is still required in the game.
- Each example has a preview link and calls under `three` and `unity`. `source` belongs on a game event, `cleanup` on exit if present. Adapt example coordinates, `transform` and `target` to the scene. Read the calls as source text and check them against the installed runtime. WebGL previews show three.js. Unity 6 URP is in preview.

Both responses use version 1 and carry a `$schema` link. See the [index schema](https://tavlei.github.io/tavlei-fx/catalog/index.schema.json) and [effect schema](https://tavlei.github.io/tavlei-fx/catalog/effect.schema.json). `sourceRevision` identifies the effect definitions and assets on GitHub. If the index and detail revisions differ during a deployment, refresh the index before combining them.

## Get code for a game event

Pick a style, element and event on a card. A copied link keeps those selections and the engine. Changing the page language keeps the same call. If a second style uses different anchors, the card clears an incompatible event.

For HTTP access, load `events.json` from the same folder as `index.json`. The [gameplay schema](https://tavlei.github.io/tavlei-fx/catalog/gameplay.schema.json) describes the response. Each entry in `examples` names one style and element. An empty `events` array means only the standard preview is available. Compare `sourceRevision` with the effect record before using the data.

```js
const url = 'https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/missile/events.json'
const response = await fetch(url)
if (!response.ok) throw Error('Gameplay examples unavailable')
const { version, examples } = await response.json()
if (version !== 1) throw Error('Unsupported gameplay version')
const variant = examples.find(v => v.style === 'toon' && v.element === 'fire')
const launch = variant?.events.find(e => e.event === 'launch')
if (!launch) throw Error('Choose a supported event')
console.log(launch.task, launch.three, launch.unity, launch.link)
```

The launch example passes the wand and moving target themselves. The game decides when an attack connects. For loops, move the teardown call to the exit path. Read all returned code as text and adapt it to the installed version.

## Build locally

Use Node 22.14 or newer and run these commands from the repository root with the effect definitions, textures and meshes committed. The build pins the source links to a Git revision.

```sh
npm ci
npx playwright install chromium
npm run catalog:pages
npm run test:catalog:pages
```

The first build renders twelve WebGL frames per style and element, then chooses a still for each pair. The directory, detail page and embedded player use the selected palette even when motion is reduced or WebGL is unavailable. The default still keeps its existing path, such as [orb in fire](https://tavlei.github.io/tavlei-fx/catalog/thumbs/projectile/orb/toon.png). For other supported elements, append the element before the extension, such as [orb in ice](https://tavlei.github.io/tavlei-fx/catalog/thumbs/projectile/orb/toon.ice.png).

Later runs reuse unchanged images in `out/catalog-posters/`. The result in `out/catalog/` targets the path `/tavlei-fx/catalog/`. To preview it locally on a fixed port, run the following from the repository root.

```sh
mkdir -p out/serve/tavlei-fx
ln -sfn ../../catalog out/serve/tavlei-fx/catalog
python3 -m http.server 4173 --bind 127.0.0.1 --directory out/serve
```

Open [the local catalog](http://127.0.0.1:4173/tavlei-fx/catalog/). The test suite checks the sitemap, Markdown companions, JSON links, both engine examples, generated TypeScript calls and browser interactions. It also opens a downloaded project with network requests blocked.

## Publishing

Publish the contents of `out/catalog/` under `catalog/` on the repository’s Pages branch. This build contains the effect definitions in the current checkout. The separate [preview gallery](https://tavlei.github.io/tavlei-fx/preview/) covers works in review. Stills show the three.js WebGL renderer and do not establish parity in other engines.

The Markdown pages, `llms.txt`, `llms-full.txt` and sitemap share the same page inventory. Unverified translations retain the indexing restrictions in the site configuration. The original `npm run site:build` command runs the standalone site generator with its own deployment defaults.

### Pack web textures

After assembling the complete Pages tree, run this from the repository root. Pick a fresh output folder.

```sh
node scripts/pack-site-textures.mjs path/to/pages out/web-textures
```

Inspect `out/web-textures/report.json` for the size and SHA-256 of each file before and after packing. Check that the current site files still have the recorded source hashes. Overlay only `out/web-textures/files/` on the site build. Keep the report with the local checks.

The packer compares every decoded RGBA byte, including RGB under transparent pixels. It keeps the original whenever the new file is larger or the same size. It skips PNGs with metadata, textures with digests in their provenance, material maps used by preview models and files pinned by the steps example. Source effect files and existing releases stay unchanged. When extending the gallery, the builder accepts either the source bytes or the matching packed image and checks the provenance separately.

### Pack effect definitions and meshes

To check a complete Pages build, keep the original site directory and build the smaller files in a new folder.

```sh
node scripts/pack-site-data.mjs path/to/pages out/web-data
```

The report lists the SHA-256 of each original and replacement. Check the original hashes against the current site before overlaying `out/web-data/files/` on your build. Run `node site/scripts/check-pages.mjs path/to/pages/catalog` on the assembled copy. Keep the original catalog for packaging offline downloads, which check the authored bytes.

The packer strips whitespace outside strings in the web catalog. For preview geometry, it reuses a vertex only when position, normal and UV match exactly. It reads the packed result back and verifies every triangle corner in order. Seams and hard edges stay intact. It skips assets pinned by a digest and meshes with unknown attributes. For preview models with one vertex per corner, packed copies carry `glbOrder: "corners"`. The GLB writer restores the original vertex order only during export. The packer checks the restored arrays against the originals before saving. Authored GLBs with nonsequential indices keep their original geometry.

Publish the matching viewer with the packed meshes. To build just the player, run `npm run previews -- --out out/player --player-only`. After the overlay, compare the downloads from the original and packed gallery with `node scripts/check-model-exports.mjs path/to/original/preview path/to/packed/preview`.

### Pack gallery recordings

For a smaller preview download, install Gifsicle and FFmpeg locally. Run the optional pass after creating the study ZIPs.

```sh
node scripts/pack-site-motion.mjs path/to/pages out/web-motion
```

The tool uses Gifsicle to encode changes between frames. Each candidate must preserve the dimensions, loop count and individual frame delays. FFmpeg independently decodes both recordings to RGBA and compares frame checksums and timestamps. An unexpected pixel change fails the run. Files that grow or include unfamiliar metadata are left out of the patch.

Compare the source hashes in `out/web-motion/report.json` with the current Pages files before applying `out/web-motion/files/`. Keep the original renders and published archives.
