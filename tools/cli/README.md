# Tavlei FX for coding agents

Find a game effect by describing it, preview the result and copy a working three.js call. Search works in English, Russian, Chinese and Japanese. The CLI and MCP server use the same catalog as the [web gallery](https://tavlei.github.io/tavlei-fx/catalog/).

## Try an example

Run with Node.js 22.23 or later and npm. The first invocation installs the [tools package](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz) and its dependencies.

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz tavlei-fx find "ice nova" --limit 3
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz tavlei-fx show projectile/orb:ice --json
```

For the ice orb, the result includes this call and [the matching preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/?style=toon&element=ice).

```js
fx.play('projectile/orb:ice', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

The positions use the demo camera. Replace them with your game’s start and impact points. See [three.js setup](../../README.md#threejs) for creating and updating `fx`. The tools include FXIR files for inspection. The separate game runtime supplies textures, meshes and rendering.

## Connect over stdio

For clients that accept an `mcpServers` map, add this entry alongside any existing servers.

```json
{
  "mcpServers": {
    "tavlei-fx": {
      "command": "npx",
      "args": [
        "--yes",
        "--package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz",
        "tavlei-fx",
        "mcp"
      ]
    }
  }
}
```

For a fully local startup, install once with `npm install -D https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/tavlei-fx-tools-0.1.0-preview.1.tgz`. Use `node` as the command. Provide the absolute path to `node_modules/tavlei-fx-tools/tools/cli/bin/tavlei-fx.mjs` followed by `mcp` as two arguments. A repository checkout after `npm ci` also works with the absolute path to `tools/cli/bin/tavlei-fx.mjs`.

All five tools read local data. They require no credentials, open no listener and write no files. Preview links are returned as text. Opening one in a browser is optional.

| Tool | Example input | Returns |
| --- | --- | --- |
| `find_effect` | `{"phrase":"fireball","limit":1}` | Ranked matches with supported style and element |
| `show_effect` | `{"id":"projectile/orb:ice"}` | Variants, source paths and one example per available style |
| `list_effects` | `{"role":"shield"}` | Effect IDs in a category |
| `list_combos` | `{}` | Named arena scenes and layer order |
| `show_combo` | `{"selection":"?show=void&layers=010","language":"ts"}` | A module for the selected layers and their assets |

Try asking an agent to find an ice spell for a moving target and show the exact preview before changing game code. For a continuous effect, save the handle and stop it when the ability ends. The [integration skill](../../skills/tavlei-fx/SKILL.md) covers timing, placement and verification.

## Rebuild and verify

Run from the repository root. The packaging script stages a fixed set of files for `npm pack`. It does not publish to a registry.

```sh
npm ci
npm run cli:archive -- 0.1.0-preview.1
node scripts/check-cli-archive.mjs out/tavlei-fx-tools-0.1.0-preview.1.tgz
```

The last command installs the tarball in a temporary directory and compares its definitions with the checkout. It runs the actual stdio server from another directory, checks all five tools and fetches every combo from the server.
