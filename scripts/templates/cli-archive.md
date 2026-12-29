# Tavlei FX Tools

Search game effects from the shell or connect an MCP client. The package contains the catalog, FXIR definitions and combo recipes. After installation the CLI and MCP server work locally without an API key, credentials or a browser.

## Try it immediately

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v{{version}}/tavlei-fx-tools-{{version}}.tgz tavlei-fx find "fireball" --code three
```

## Install once in a project

```sh
npm install -D https://github.com/tavlei/tavlei-fx/releases/download/v{{version}}/tavlei-fx-tools-{{version}}.tgz
npx tavlei-fx find "fire wings" --code unity
npx tavlei-fx find "ice ring on landing" --code three
npx tavlei-fx find projectile/missile:fire --event launch --code unity
npx tavlei-fx find "ice nova" --limit 3 --json
npx tavlei-fx show projectile/orb:fire --json
npx tavlei-fx list --role beam
```

The `show` command prints one example per available style. The first match in `find --json` includes `example.source` for three.js, `example.unity.source` for Unity 6 URP and optional cleanup for each. Use `example.poster` for a palette-specific PNG or `example.preview` for WebGL playback. Check the asset list before copying an effect. Unity visual parity is under review. See [Unity setup](https://github.com/tavlei/tavlei-fx#unity) for C#. The `authored` paths resolve from the root of this package. For game integration, use the [three.js runtime and Vite plugin](https://github.com/tavlei/tavlei-fx#threejs). The tools package contains no media.

For game events, use a phrase such as `ice ring on landing` or supply `--event` explicitly. With `--json`, read `example.gameplay` for the trigger, the two engine calls and a verification task. A plain `show` lists compatible events for each style. [See the launch example](https://tavlei.github.io/tavlei-fx/?fx=projectile%2Fmissile%3Afire&style=toon&event=launch&engine=unity).

## Export one effect for three.js

Choose an exact ID with `find`, then export the selected style and element. In a project with `three@0.187.0`, generate the file in the directory that will import it.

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
- `nova/ring` works offline. For artwork such as the frost flake in `nova/shard`, point `--assets` at the matching web package’s assets directory. Alternatively, `--fetch` retrieves only the selected files from the same GitHub release tag. The tool checks sizes and SHA-256 digests before writing.
- Only `module` writes a file. Search, lookups and the MCP server stay local and read-only.

```sh
npx tavlei-fx module nova/shard:ice --style toon --event landing --assets node_modules/tavlei-fx/assets --out src --json
```

## Local MCP over stdio

Run `node` with two arguments, the absolute path to `node_modules/tavlei-fx-tools/tools/cli/bin/tavlei-fx.mjs` and `mcp`. The server exposes five read-only tools. Find and inspect a single effect with `find_effect`, `show_effect` and `list_effects`. For layered spells use `list_combos` and `show_combo`. The latter returns a JavaScript or TypeScript module and the textures used in its layers. Shared links are parsed locally.

[Try the gallery](https://tavlei.github.io/tavlei-fx/catalog/) · [Browse the source](https://github.com/tavlei/tavlei-fx) · [Report an issue](https://github.com/tavlei/tavlei-fx/issues)
