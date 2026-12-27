# Tavlei FX

**461 game effects for three.js and [1,000+ playable previews](https://tavlei.github.io/tavlei-fx/preview/).** Cast a spell, swap its element and download the scene as an editable project. MIT licensed. Unity 6 URP is in preview.

[Play the arena](https://tavlei.github.io/tavlei-fx/) · [Browse 461 effects](https://tavlei.github.io/tavlei-fx/catalog/) · [1,000+ previews](https://tavlei.github.io/tavlei-fx/preview/) · [3D town](https://tavlei.github.io/tavlei-fx/town/) · [Mix a spell](https://tavlei.github.io/tavlei-fx/mix/) · [Get sprites](https://tavlei.github.io/tavlei-fx/sprites/) · [Ask a coding agent](#ask-a-coding-agent)

<a href="https://tavlei.github.io/tavlei-fx/sprites/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/sprite-cast.png">
    <img width="1104" src="docs/media/sprite-cast.webp" alt="Twelve examples from the sprite pack, including a fox familiar, an ice strike, a portal, a windmill and a steam train">
  </picture>
</a>

## Take one into a game

- **3D** — Open the [catalog](https://tavlei.github.io/tavlei-fx/catalog/) and choose **Download ZIP**. Each effect comes with an offline player and a Vite project you can edit. This checkout contains 461 effect IDs across 639 FXIR files.
- **Animated models** — [Walk the town](https://tavlei.github.io/tavlei-fx/town/) or download [96 animated GLBs](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Dioramas.zip). Pick a district, inspect a building or vehicle and save a self-contained model with a looping animation. [Source and import notes](examples/town).
- **2D** — [Play 96 sprite sheets](https://tavlei.github.io/tavlei-fx/sprites/) or [download the pack](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Sprites.zip). Each sheet has 36 transparent frames and a JSON timing map. [Play three at once in PixiJS 8](https://tavlei.github.io/tavlei-fx/sprites/pixi/) or [read the example](examples/pixi).
- **Vue and Canvas** — [Play Spellstep](https://tavlei.github.io/tavlei-fx/steps/) or [get the offline game and source](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-Spellstep.zip). [The example](examples/steps) uses the last frame of each of 24 animated attacks as its hit map.
- **Map markers** — [Try 24 animated signs](https://tavlei.github.io/tavlei-fx/sprites/markers/) or [download their PNGs, JSON and CSS](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-24-Markers.zip). Each 4 × 4 sheet loops on its own.
- **Custom spells** — [Layer up to six effects](https://tavlei.github.io/tavlei-fx/mix/), drag their start times and share a link. Save the result as a GIF, a [transparent sprite sheet](examples/mixer#export-a-transparent-sprite-sheet) or a ZIP with an offline player and an [editable Svelte 5 project](examples/mixer).

## Explore 1,000+ playable previews

[![Open the gallery of Tavlei FX studies](docs/media/home/studies.jpg)](https://tavlei.github.io/tavlei-fx/preview/)

[Browse GLB models](https://tavlei.github.io/tavlei-fx/preview/?set=Models) · [Collect a relic](https://tavlei.github.io/tavlei-fx/preview/?set=Treasury) · [Try a shield](https://tavlei.github.io/tavlei-fx/preview/?set=Bastions) · [Summon a companion](https://tavlei.github.io/tavlei-fx/preview/?set=Familiars) · [Ride a tram](https://tavlei.github.io/tavlei-fx/preview/?set=Crossings&fx=environment_loop%2Fhill_tram%2Frealistic) · [Cast a spell](https://tavlei.github.io/tavlei-fx/preview/?set=Invocations) · [Browse in Russian](https://tavlei.github.io/tavlei-fx/preview/?lang=ru)

[Download 100 additional studies](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-100-Extras.zip) to explore 24 relics, 24 reactive shields, 25 beams and [27 moving mountain landmarks](https://tavlei.github.io/tavlei-fx/preview/?set=Highlands). Choose **Download GLB** on any landmark to save just the model and animation.

[Download the 1,000-study collection](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-1000-Studies.zip). Extract the ZIP, open `Open.html` and select any effect to download its own editable three.js project. The offline player loads assets on demand.

The 1,000-study snapshot contains 827 effect IDs outside the main catalog. The remaining previews explore new styles and revisions of existing effects. Art review and Unity parity checks are ongoing.

If you want to come back for new effects, **star this repository** to keep it in your GitHub stars.

[Offline arena](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-Arena.zip) · [Eight Vite starters](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-8-Starters.zip) · [three.js](#threejs) · [Unity](#unity) · [CLI and MCP](#cli-and-mcp)

## Embed one effect

Switch **Studio** to [Duel](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/?style=toon&element=ice&stage=duel) to check where the projectile meets its target. Try [Harbor in the rain](https://tavlei.github.io/tavlei-fx/preview/?fx=screen%2Frain_lens%2Frealistic&stage=harbor) for a view of the scene through the lens. Links and embeds remember your scene. An effect ZIP contains the effect on its own.

Choose an effect and element in the [catalog](https://tavlei.github.io/tavlei-fx/catalog/), then use **Copy embed**. Paste the iframe into an HTML page to give visitors a [live preview](https://tavlei.github.io/tavlei-fx/embed/?fx=projectile%2Forb%2Ftoon&element=ice). They can rotate it, replay the shot or trigger a hit on a status effect. [Embed options](examples/embed) include a transparent background and starting paused.

## React Three Fiber

[Play Rune Break](https://tavlei.github.io/tavlei-fx/fiber/) or [download its source](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-React.zip). Cast a fireball, an ice blade or a lightning bolt to break nine runes. The [React example](examples/fiber) shows how to play an impact from `onHit`, step the effects in `useFrame` and dispose the runtime on unmount. It bundles eight definitions and one texture. In the extracted folder run `npm install` and `npm run dev`.

## Run the arena

[![Launch the spell arena](docs/media/arena-preview.webp)](https://tavlei.github.io/tavlei-fx/)

Start in a local checkout with Node.js 22.23 and npm. Run these commands to build a standalone page.

```sh
npm ci
npm run arena:offline
```

Open `out/Start.html` to choose a scene or give your agent a task. Keep `Start.html`, `arena-preview.webp` and `Tavlei-Arena.html` together when moving the demo. You can also open `out/Tavlei-Arena.html` on its own. Offline, `Copy preset` copies only the query (for example `?show=void`). Append it to another copy of the arena in the address bar. Hosted builds offer `Copy link` instead. For a live development server instead, run these from the checkout root after `npm ci` and open the URL Vite prints.

```sh
npm run build -w tavlei-fx
cd examples/showcase
npm install
npm run dev
```

Add `?show=void` to see Singularity or `?show=wings` for Phoenix. Open `Effects`, search for a spell, play it, then use `Copy code`. The snippet uses your `fx` instance and scene references such as `from`, `to`, `at` or `enemy`. Set these in your game before running it. Try `Replay` in slow motion to see how the layers fit together.

[More arena controls](examples/showcase/README.md) · [Small Vite example](examples/vite/README.md)

## Start a standalone three.js demo

For a local preview, run `npm ci` once in the checkout, then `npm run arena:demo -- Singularity ../singularity-demo`. This creates a new project, installs its dependencies and starts Vite. Open the printed address. For subsequent runs, use `npm run dev` in the generated folder.

To export without launching Vite, use `arena:starter` below.

Run `npm ci` once in the checkout. The first starter builds the web runtime. Later exports reuse it while the runtime sources, build outputs and selected textures match. Use an unused directory whose parent exists.

```sh
npm run arena:starter -- Singularity ../singularity
cd ../singularity
npm install
npm run dev
```

The generated README lists the selected layers, the exact recipe query and a task for your coding agent. With reduced motion enabled, press Play to start. The starter packs the current web build into the new project. It needs no checkout at runtime. The generated Vite config serves the effect textures in development and emits them in production. Run `npm run build -- --base /demo/` in the starter and serve the resulting dist directory at /demo/. To verify this Singularity build with Playwright Chromium, run `node scripts/check-singularity.mjs ../singularity` from the checkout. This checks the first cast, stopping and replay at phone width. For any combo built with the same base path, run `node scripts/check-starter-preview.mjs ../singularity` with one or more project folders to verify visible playback, replay and all selected PNGs. Use `npm run --silent arena:combo -- --list` for alternative names. The starter shows the visual effect alone, without arena characters or sound.

In the preview, choose Code to copy JavaScript, TypeScript or an AI prompt for the selected layers. Give the coding agent access to the generated folder alongside the prompt. If clipboard access is blocked, copy the selected text manually. These options also work without WebGL.

Each starter includes the selected layers in two forms. The preview runs `combo.mjs`. For a TypeScript game, copy `combo.ts` instead. It imports the `Fx` type from `tavlei-fx/game`. Both files are generated once, so edits to one do not update the other.

The production starter imports only the definitions in its generated `effects.json`. To use the same pattern in an existing Vite game, copy the file and use `createFxWithRegistry({ scene, renderer, camera, registry: createRegistry(definitions) })` with that JSON import. Keep the corresponding texture plugin from the starter. Include every effect, style and impact your game will play. A missing definition fails at playback. The standard `createFx` remains available for games using the entire catalogue.

The generated starter includes its own private `tavlei-fx.tgz` with three runtime exports (`createFxWithRegistry`, `createRegistry`, `texturesReady`), the selected PNGs and their provenance records. Run `node scripts/check-starter-package.mjs ../singularity` from the checkout after installation to compare that package against the source files. Regenerate the starter to switch presets. For a game that needs the full catalogue, install the regular web package instead. Passing a compatible local archive as the final starter argument copies it unchanged.

Both commands also accept a copied arena combo URL or offline preset instead of a name. Quote it as one argument. Only the query is read, and no page is fetched. These examples keep just the ground portal from Singularity.

```sh
npm run arena:starter -- "?show=void&layers=010" ../portal
npm run --silent arena:combo -- "?show=void&layers=010" ../portal.mjs
```

## Ask a coding agent

Give the agent the path to this checkout and the [Tavlei FX skill](skills/tavlei-fx/SKILL.md). Try this request.

> Use Tavlei FX to cast a fireball from my player to the nearest enemy. On impact, show flames on the enemy for three seconds. Keep damage in the game logic. Run the scene and verify the flames disappear.

The skill explains how to search, check styles and connect playback to your game's update loop.

For the same Singularity as the arena, use the three.js setup below and run this in the checkout:

```sh
npm run --silent arena:combo -- --list
npm run --silent arena:combo -- --textures Singularity
npm run --silent arena:combo -- Singularity "/absolute/game/src/singularity.mjs"
```

For TypeScript, choose a new `.ts` or `.mts` output file instead of `.mjs`. The module imports the `Fx` type and accepts an optional three-number position. Standard output stays JavaScript. For strict TypeScript projects, import `createFx`, `Fx` and other gameplay helpers from `tavlei-fx/game`. This entry shares the runtime with `tavlei-fx` and excludes the advanced batching and particle types. Importing the root entry still exposes the `three.quarks` QuarksLoader TS2416 error with TypeScript 5.9.3.

To build a selective registry directly for an existing game, use a new file path and list every selection the game needs. This example includes only the portal layer of Singularity, both Meteorfall layers including the impact, and a standalone blizzard.

```sh
npm run --silent arena:combo -- --registry ../game/effects.json "?show=void&layers=010" Meteorfall aoe/blizzard/toon
npm run --silent arena:combo -- --vite ../game/fx-textures.mjs "?show=void&layers=010" Meteorfall aoe/blizzard/toon
```

Import the JSON into `createRegistry` as shown above. The export deduplicates definitions by effect ID and style. The PNG files still come from the installed package. The MCP tool `show_combo` returns the required keys for each combo in `registryKeys` without sending the full definitions.

In an existing Vite game, run `npm run --silent arena:combo -- --vite "/absolute/game/fx-textures.mjs" Singularity Phoenix aoe/blizzard/toon` from this checkout. Add the generated default export to the Vite plugins array. Choose a new file path and list every combo or quoted selection you use.

For a catalogue effect, pass the effect ID and style together, for example `npm run --silent arena:combo -- --textures aoe/blizzard/toon`. Both `--textures` and `--vite` also accept the quoted catalogue link from Copy link or Copy preset, for example `"?fx=aoe%2Fblizzard&style=toon&element=ice"`. Keep all three fields. The `--textures` command prints the PNG paths relative to the installed package. Use the same combo name or quoted arena query for the texture list and the module. [Serve the files in Vite](skills/tavlei-fx/references/threejs.md#file-textures-in-vite) in both development and production.

Import `playCombo` from the generated file. Call `const stopLoops = playCombo(fx, [0, 1.4, 0])` once and `stopLoops()` when the ability ends. Keep calling `fx.update(dt)` through the fade. An optional binary mask after the file path selects the same layers as an arena link. Existing files are protected.

## three.js

Install the full web preview in your project from the public GitHub release. You can use this command without cloning the repository.

```sh
npm install three@0.187.0 https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-0.1.0-preview.1.tgz
```

For Vite, add the archive’s texture plugin to your existing configuration. It serves the PNGs in development and copies them into the production build. The browser requests textures as effects use them. For a bundle with only the effects you select, use a [standalone starter](#start-a-standalone-threejs-demo).

```js
// vite.config.js
import textures from 'tavlei-fx/vite'

export default { plugins: [textures] }
```

In your game, reuse the scene, renderer and camera.

```js
import { createFx } from 'tavlei-fx/game'

const fx = createFx({ scene, renderer, camera })

function cast(player, enemy) {
  fx.play('projectile/orb:fire', { from: player, to: enemy })
    .onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))
}
```

Call `cast(player, enemy)` with two objects in your scene. Run `fx.update(dt)` once per frame before rendering, with `dt` in seconds. Call `fx.dispose()` on teardown.

[Complete scene, local checkout setup and React Three Fiber](skills/tavlei-fx/references/threejs.md)

To reproduce the web archive from a checkout, run `npm ci`, `npm run web:archive -- 0.1.0-preview.1` and `npm run test:web-archive -- out/tavlei-fx-0.1.0-preview.1.tgz`. The test installs the archive in a temporary Vite app and plays a fire orb that triggers a blizzard.

## Unity

In a Unity 6 URP project, use Package Manager's `Install package from disk` and select `runtimes/unity/package.json`. Save this as `Fireball.cs`, attach it to the player, assign a visible enemy in the Inspector and enter Play mode.

```csharp
using Tavlei.Fx;
using UnityEngine;

public class Fireball : MonoBehaviour
{
    public Transform enemy;

    void Start()
    {
        var target = enemy;
        if (target == null) return;
        Fx.Play("projectile/orb", element: "fire", from: transform, to: target)
          .OnHit(_ => {
              if (target != null) Fx.Status(target, "status/burn", seconds: 3f);
          });
    }
}
```

[Unity setup, callbacks and loops](skills/tavlei-fx/references/unity.md)

## CLI and MCP

[Download the desktop MCP Bundle](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-0.1.0-preview.1.mcpb) for clients that open `.mcpb` files. This unsigned preview includes the local catalog, five read-only tools and their dependencies. [Setup and example prompt](tools/cli#desktop-bundle).

To try one effect without a checkout, use the [tools archive](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz) with Node.js 22.23 or later and npm.

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz tavlei-fx show projectile/orb:ice
```

This prints a three.js call and a playable link for each available style. The [MCP setup](tools/cli/README.md) uses the same catalog and five local, read-only tools. Install the web runtime separately when you add effects to a game.

In a checkout, run these commands from the root after `npm ci`. Search works without building the web package.

```sh
npx tavlei-fx find "fireball" --limit 1 --json
npx tavlei-fx show projectile/orb --json
npx tavlei-fx list --role projectile
```

For example, `fireball` matches `projectile/orb:fire`. Check `variants` in the `show` result for available style and element pairs.

For MCP, configure a stdio server with command `node` and arguments `["/absolute/path/to/tavlei-fx/tools/cli/bin/tavlei-fx.mjs", "mcp"]`. For individual effects use `find_effect`, `show_effect` and `list_effects`. For layered three.js effects, call `list_combos` to see the layer order, then `show_combo` with `{"selection":"?show=void&layers=010","language":"ts"}` to get only the portal. Read `structuredContent` or the equivalent JSON text. The result includes module source, package-relative PNG paths, a portable preset query, the default world position and a loop count. The server reads local recipes without fetching the URL or writing to your game.

## Inside the library

The [effect sources](effects) compile to FXIR, a shared [effect format](spec) read by the [web](runtimes/web) and [Unity](runtimes/unity) runtimes. Check an effect in your target engine and camera before shipping. A web preview alone cannot establish visual parity.

[Authoring rules](AGENTS.md) · [Taxonomy](taxonomy) · [Material compiler](compiler) · [Render tools](tools/render) · [MIT license](LICENSE)

The public preview runs on three.js WebGL. Unity 6 URP visual parity is still under review. Build the hosted version with `node scripts/arena-pages.mjs` and serve `out/arena-pages/`.
