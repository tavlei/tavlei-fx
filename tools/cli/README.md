# Tavlei FX for coding agents

Find a game effect by describing it, preview the result and copy a three.js or Unity 6 URP call. Search works in English, Russian, Chinese and Japanese. The CLI and MCP server use the same catalog as the [web gallery](https://tavlei.github.io/tavlei-fx/catalog/).

## Desktop bundle

[Download the MCP Bundle](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-0.1.0-preview.7.mcpb) and open the `.mcpb` file in a compatible client with a Node.js 22.23 or later runtime. The preview bundle is unsigned. It includes the server, JavaScript dependencies, license notices and a snapshot of the main catalog. No npm install or checkout is needed. The client can search offline. Following a link to a preview or a project download needs a connection.

After enabling the extension, try this request.

> Find fire wings in Tavlei FX. Show me the motion in both styles, give me the Unity C# call and explain how to remove the wings when the spell ends.

For clients that display MCP images, use `show_effect` with `{"id":"aura/wings:fire","frames":true}`. It returns a strip per matching style. For a single result use `find_effect` with `{"phrase":"fire wings","style":"toon","frames":true}`.

![Fire wings opening and closing at 0.10, 1.10 and 2.30 seconds](../../docs/media/fire-wings-frames.jpg)

The frames come from the three.js WebGL rig. The camera stays fixed across each strip, so you can judge travel and changes in size. The times are seconds from the start of the effect. The desktop bundle holds the images locally. With `frames` omitted, tool responses stay text-only.

The five tools below are also available through the stdio setup. Install one copy in a given client to keep the tool names unambiguous.

## Try an example

Run with Node.js 22.23 or later and npm. The first invocation installs the [tools package](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz) and its dependencies.

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz tavlei-fx find "ice nova" --code unity
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz tavlei-fx show projectile/orb:ice --json
```

Use `--code three` for JavaScript or `--code unity` for C#. With `--json`, the first match includes `example.source`, `example.unity.source`, `example.registryKey`, `example.preview` and `example.assets`. Keep the optional cleanup call for the corresponding engine until the effect ends. The browser uses three.js. Unity visual parity is under review.

For the ice orb, the result includes this call and [the matching preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/?style=toon&element=ice).

```js
fx.play('projectile/orb:ice', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

The positions use the demo camera. Replace them with your game’s start and impact points. See [three.js setup](../../README.md#threejs) for creating and updating `fx`. The tools include FXIR files for inspection. The separate game runtime supplies textures, meshes and rendering.

## Connect a game event

Try a landing or launch after installing the tools package or running `npm ci` in a checkout.

```sh
npx tavlei-fx find "ice ring on landing" --code three
npx tavlei-fx find projectile/missile:fire --event launch --code unity
npx tavlei-fx show aura/wings:fire --event flight --json
```

The first example uses the contact under the player’s feet. The second passes two live Transforms so the missile can follow a moving target. [Inspect the launch](https://tavlei.github.io/tavlei-fx/?fx=projectile%2Fmissile%3Afire&style=toon&event=launch&engine=unity).

With version `0.1.0-preview.6` or later, try `find_effect` with `{"phrase":"ice ring on landing"}`. For an exact ID, `show_effect` accepts `{"id":"aura/wings:fire","event":"flight"}`. The response keeps both default examples and adds `gameplay` to each selected example. Read `gameplay.task` for timing and checks, `gameplay.three` or `gameplay.unity` for code, and `gameplay.link` for the same setup in the browser. Move any commented cleanup call into the release or despawn path.

- `find` infers one compatible event from a clear phrase. A negated or ambiguous trigger keeps the preview call. An explicit `event` takes priority. If the top match cannot use it, check `eventError` and try a supported key.
- `show` without an event lists `examples[].events` for each style, including unranked palettes. With an event, only compatible styles return examples and frames. The full variant list stays available for comparison.

## Export one effect for three.js

Use the [tools archive](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz) or a checkout after `npm ci`. A source checkout reads its own artwork locally. Choose an exact ID with `find`, then export the selected style and element. In a project with `three@0.187.0`, generate the file in the directory that will import it.

```sh
npx tavlei-fx module nova/ring:ice --style toon --event landing --out src
```

```js
import { createFx, ref, style } from './tavlei-nova-ring-toon-ice.mjs'

const fx = await createFx({ scene, camera, renderer })
function onLanding(landingPoint) {
  fx.play(ref, { at: landingPoint, style })
}
```

Call `fx.update(dt)` once per frame with elapsed seconds. Call `fx.dispose()` at scene teardown. Use the existing renderer and game loop. The first lines of each file show the call for that effect. For multiple effects, prefer the shared web runtime.

- The output directory must already exist. It defaults to the current directory. The command refuses to replace an existing file.
- Add `--json` to return the filename, ID, style, event when selected, asset names, size and an integration task. The generated file is identical in either mode.
- `nova/ring` works offline. For artwork such as the frost flake in `nova/shard`, point `--assets` at the matching web package’s assets directory. For a release archive, `--fetch` instead retrieves only the selected files from the same GitHub release tag. The tool checks sizes and SHA-256 digests before writing.
- Only `module` writes a file. Search, lookups and the MCP server stay local and read-only.

```sh
npx tavlei-fx module nova/shard:ice --style toon --event landing --assets node_modules/tavlei-fx/assets --out src --json
```

For setup and removal, see [what each tool can access](../../README.md#access-and-removal).

## Connect over stdio

For clients that accept an `mcpServers` map, add this entry alongside any existing servers.

```json
{
  "mcpServers": {
    "tavlei-fx": {
      "command": "npx",
      "args": [
        "--yes",
        "--package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz",
        "tavlei-fx",
        "mcp"
      ]
    }
  }
}
```

For a fully local startup, install once with `npm install -D https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz`. Use `node` as the command. Provide the absolute path to `node_modules/tavlei-fx-tools/tools/cli/bin/tavlei-fx.mjs` followed by `mcp` as two arguments. A repository checkout after `npm ci` also works with the absolute path to `tools/cli/bin/tavlei-fx.mjs`.

All five tools read local data. They require no credentials, open no listener and write no files. The npm package keeps images out of the download. Use `example.poster` for the selected palette's PNG and `example.preview` for playback. Only the desktop bundle advertises the optional `frames` input.

| Tool | Example input | Returns |
| --- | --- | --- |
| `find_effect` | `{"phrase":"fireball","limit":1}` | Ranked matches and both engine calls for the best match |
| `show_effect` | `{"id":"projectile/orb:ice"}` | Variants, source paths, previews, assets and both engine calls per style |
| `list_effects` | `{"role":"shield"}` | Effect IDs in a category |
| `list_combos` | `{}` | Named arena scenes and layer order |
| `show_combo` | `{"selection":"?show=void&layers=010","language":"ts"}` | A module for the selected layers and their assets |

Try asking an agent to find an ice spell for a moving target and show the exact preview before changing game code. For a continuous effect, save the handle and stop it when the ability ends. The [integration skill](../../skills/tavlei-fx/SKILL.md) covers timing, placement and verification.

## Rebuild and verify

Run from the repository root after installing dependencies. Both formats use the same catalog allowlist. The desktop build uses headless Chromium to render the icon and the authored effects. It caches the strips under `out/agent-frames`. The first build can take a while. To regenerate a single effect first, run `npm run cli:frames -- projectile/orb`. These commands write local archives without publishing them.

```sh
npm ci
npm run cli:archive -- 0.1.0-preview.7
node scripts/check-cli-archive.mjs out/tavlei-fx-tools-0.1.0-preview.7.tgz
npm run cli:bundle -- 0.1.0-preview.7
node scripts/check-desktop-bundle.mjs 0.1.0-preview.7
```

The archive check installs the tarball in a temporary directory and compares its definitions with the checkout. The bundle check decodes every strip offline, checks for empty frames and runs the packaged stdio server from another directory. Both checks exercise all five tools.
