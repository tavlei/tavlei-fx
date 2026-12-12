---
name: tavlei-fx
description: Use when adding or adapting 3D game VFX in three.js or Unity 6 URP with Tavlei FX. Search a local checkout for effects such as a fireball, frost nova, shield, aura, weather or status overlay, verify available styles, integrate the calls and test playback. Supports CLI and MCP discovery.
---

# Add a Tavlei FX effect

## Locate the library and game

- Identify the game root and the Tavlei FX checkout. The checkout contains `tools/cli/bin/tavlei-fx.mjs`, `catalog.json` and `effects/`. If the skill was copied separately, locate the checkout before running commands.
- Use Node.js 22.23 with npm. In a fresh checkout run `npm ci` at its root. Keep the CLI and runtime on the same revision. Avoid fetching an unrelated registry package.
- Inspect the game's renderer, frame loop, scene units and ability events. For `three` or `@react-three/fiber` follow [three.js](references/threejs.md). For Unity 6 check that URP is active and follow [Unity](references/unity.md).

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
