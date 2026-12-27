# Tavlei FX Tools

Search game effects from the shell or connect an MCP client. The package contains the catalog, FXIR definitions and combo recipes. After installation the CLI and MCP server work locally without an API key, credentials or a browser.

## Try it immediately

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v{{version}}/tavlei-fx-tools-{{version}}.tgz tavlei-fx find "fireball" --limit 1
```

## Install once in a project

```sh
npm install -D https://github.com/tavlei/tavlei-fx/releases/download/v{{version}}/tavlei-fx-tools-{{version}}.tgz
npx tavlei-fx find "ice nova" --limit 3 --json
npx tavlei-fx show projectile/orb:fire --json
npx tavlei-fx list --role beam
```

The `show` command prints one example per available style. Each example has a three.js call, a link to play that combination, and the package-relative paths of assets used by the game runtime. The `authored` paths resolve from the root of this package. For game integration, use the [three.js runtime and Vite plugin](https://github.com/tavlei/tavlei-fx#threejs). The tools package contains no media.

## Local MCP over stdio

Run `node` with two arguments, the absolute path to `node_modules/tavlei-fx-tools/tools/cli/bin/tavlei-fx.mjs` and `mcp`. The server exposes five read-only tools. Find and inspect a single effect with `find_effect`, `show_effect` and `list_effects`. For layered spells use `list_combos` and `show_combo`. The latter returns a JavaScript or TypeScript module and the textures used in its layers. Shared links are parsed locally.

[Try the gallery](https://tavlei.github.io/tavlei-fx/catalog/) · [Browse the source](https://github.com/tavlei/tavlei-fx) · [Report an issue](https://github.com/tavlei/tavlei-fx/issues)
