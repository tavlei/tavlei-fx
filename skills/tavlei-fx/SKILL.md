---
name: tavlei-fx
description: Use when adding or adapting 3D game VFX in three.js or Unity 6 URP with Tavlei FX. Search a local checkout for effects such as a fireball, frost nova, shield, aura, weather or status overlay, verify available styles, integrate the calls and test playback. Supports CLI and MCP discovery.
---

# Add a Tavlei FX effect

## Locate the library and game

- For a connected Tavlei FX MCP server, try `find_effect` and `show_effect` first. Check `examples` for three.js calls, cleanup and preview links. A tools-only install includes the catalog and FXIR, with the game runtime available separately. Use the checkout for Unity and for generating a starter or selective registry.
- Identify the game root and the Tavlei FX checkout. The checkout contains `tools/cli/bin/tavlei-fx.mjs`, `catalog.json` and `effects/`. If the skill was copied separately, locate the checkout before running commands.
- Use Node.js 22.23 with npm. In a fresh checkout run `npm ci` at its root. Keep the CLI and runtime on the same revision. Avoid fetching an unrelated registry package.
- Inspect the game's renderer, frame loop, scene units and ability events. For `three` or `@react-three/fiber` follow [three.js](references/threejs.md). For Unity 6 check that URP is active and follow [Unity](references/unity.md).

## Match a named arena combo in three.js

With MCP connected, call `list_combos` for names and layer order. Call `show_combo` with `selection` set to the name or shared combo link and `language` set to `js` or `ts`. Read `structuredContent` or the equivalent JSON text. Use `source` and `textures` in the game. For a selective three.js registry, check `registryKeys` (includes impacts). From the checkout run `npm run --silent arena:combo -- --registry ../game/effects.json "?show=void&layers=010"` with the actual quoted preset and a new destination. Include all other required selections as additional arguments. Use the same selections for `--vite`. Pass the imported JSON to `createRegistry`. The `origin` is the first enabled layer’s default position. If `loopCount` is positive, retain the returned stop function. Use `preset` to reproduce the selection in the arena. This read-only tool does not install dependencies or create files.

For a new standalone three.js demo, after `npm ci` run `npm run arena:starter -- Singularity ../singularity` in the checkout. The first export builds the web package. Exports recheck runtime sources, build outputs and selected textures before reuse. In that new directory run `npm install` and `npm run dev`. The starter archive only includes the explicit registry API and selected textures. Regenerate it when changing presets. For an existing game, use the regular web package and module export below instead.

For an arena name such as Singularity, Phoenix or Ice Nova, run `npm run --silent arena:combo -- --list` in the checkout first. Each name represents multiple effects. Follow the [three.js installation steps](references/threejs.md), then run `npm run --silent arena:combo -- Singularity "/absolute/game/src/singularity.mjs"` with a new file path. For TypeScript games use a new `.ts` or `.mts` output path to generate typed code. Standard output is JavaScript. In strict TypeScript projects import gameplay helpers from `tavlei-fx/game` in the full web package to avoid the QuarksLoader declaration conflict. For shared combos, pass the whole copied URL or offline query as one literal argument instead of the name in either command. Example: `npm run --silent arena:combo -- "?show=void&layers=010" "/absolute/game/src/portal.mjs"`. Do not append another mask or fetch the link. Existing files are never replaced.

Individual catalogue effects use the exact ID and style, for example `npm run --silent arena:combo -- --textures aoe/blizzard/toon`. The element is omitted because textures are listed per definition. For `--textures` and `--vite`, you can also pass a copied catalogue query with fx, style and element as one literal argument. Mix these selections with combos in the same Vite plugin. Module export and standalone starters require a combo.

For Vite, generate a texture plugin with `npm run --silent arena:combo -- --vite "/absolute/game/fx-textures.mjs" Singularity`. Pass all required combo names or quoted queries after the new output path and add its default export to the existing Vite plugins. For the exact file list run `npm run --silent arena:combo -- --textures Singularity`, substituting the same name or quoted query used for the module. The JSON array contains package-relative PNG paths, including impact textures. Serve these in development and production.

Import `playCombo` from the generated module. Call `const stopLoops = playCombo(fx, [0, 1.4, 0])` once for Singularity. The position anchors the first enabled layer. Omit it for arena coordinates. Call `stopLoops()` when the ability ends. One-shots finish naturally. Keep updating and rendering through the fade. Verify texture requests and replay. Audio and camera are arena-only.

## Find a match

Run in the checkout root. Try the user's words first.

```sh
npx tavlei-fx find "ледяная волна вокруг игрока" --limit 3 --json
npx tavlei-fx show nova/ring --json
npx tavlei-fx list --role nova
```

Alternatively use MCP via stdio. Set the server command to `node` and pass the absolute path to `tools/cli/bin/tavlei-fx.mjs` and `mcp` as separate arguments. Call `find_effect`, `show_effect` or `list_effects`.

Compare the action, target, element and style. Check `authored` for the actual style files and `variants` for element support. If the match is weak, inspect `didYouMean` or search by role. Explain any substitution. Do not insert calls to unavailable effects.

## Connect it to the game

| Intent | three.js | Unity |
|---|---|---|
| Burst at a point | `fx.play('nova/ring:ice', { at })` | `Fx.Play("nova/ring", at, element: "ice")` |
| Projectile | `fx.play('projectile/orb:fire', { from, to })` | `Fx.Play("projectile/orb", from: from, to: to, element: "fire")` |
| Timed overlay | `fx.status(enemy, 'status/burn', { seconds: 3 })` | `Fx.Status(enemy, "status/burn", seconds: 3f)` |
| Persistent torch | `fx.loop('environment_loop/torch', at)` | `Fx.Loop("environment_loop/torch", at)` |

Use world positions for ground effects and a hand or staff origin for projectiles. Trigger one-shots on game events. Retain loop handles and stop them on exit. Keep hit detection and damage in game logic. See [adaptation notes](references/adapt.md).

## Verify

Run in the target scene. Check placement, impact, expiry and a second cast. Inspect errors and texture requests. For web, check a production build too. Report the chosen ID, style, element, changed files, checks run and any unverified engine or renderer.
