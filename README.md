# Tavlei FX

**3D game effects for coding agents.** Describe an effect, preview it and get the call for an existing Unity 6 URP or three.js game. Both engines read the same effect definition. MIT licensed.

[Search effects](https://tavlei.github.io/tavlei-fx/) · [Install the skill](#ask-a-coding-agent) · [Unity](#unity) · [three.js](#threejs) · [JSON](#get-a-call-over-http) · [CLI and MCP](#cli-and-mcp)

> When the wizard lands, send an ice ring out from her feet. Keep the landing and damage logic as it is. Check a second jump.

[**Ice nova on landing**](https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&style=toon&event=landing) resolves to `nova/ring` with element `ice`. Run one call from the landing event.

```js
// landingPoint is the world-space ground contact [x, y, z].
fx.play('nova/ring:ice', { at: landingPoint, style: 'toon' })
```

```csharp
// landingPoint is the world-space ground contact (Vector3).
Fx.Play("nova/ring", landingPoint, element: "ice", style: "toon");
```

<a href="https://tavlei.github.io/tavlei-fx/?fx=projectile%2Forb%3Afire&amp;style=toon"><img width="32%" src="docs/media/fireball.gif" alt="Fireball in the three.js arena"></a> <a href="https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/"><img width="32%" src="docs/media/shield.gif" alt="Shield in the three.js arena"></a> <a href="https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&amp;style=toon"><img width="32%" src="docs/media/frost.gif" alt="Frost in the three.js arena"></a>

[Browse 461 effects](https://tavlei.github.io/tavlei-fx/catalog/) across 639 effect and style combinations. The browser previews use three.js WebGL. Unity 6 URP support is in preview and visual parity is under review.

[Download the offline catalog](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/Tavlei-FX-Catalog.zip) (68 MiB). Extract the ZIP and open `index.html`. Search, preview effects, try the three gameplay lessons and copy code without a server or internet access. The game runtimes are separate downloads below.

[Place an effect on a 3D model](https://tavlei.github.io/tavlei-fx/place/). Aim at a moving windmill blade and download the three.js project. For your own model, pick a point on a local GLB and export the attachment code. The model stays in your browser.

## Ask a coding agent

In your game directory, install the [Tavlei FX skill](https://skills.sh/tavlei/tavlei-fx/tavlei-fx) in a compatible coding agent. [Read the instructions](skills/tavlei-fx/SKILL.md) before using it.

```sh
npx skills add tavlei/tavlei-fx --skill tavlei-fx
```

[Download just the skill](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/Tavlei-FX-Skill.zip) to install from a local folder. Review `tavlei-fx/SKILL.md` and import the `tavlei-fx` folder in your agent. The offline catalog includes the same files under `skill/`. The skill has four reference guides and requires no install scripts.

Try the landing request above or [choose an effect](https://tavlei.github.io/tavlei-fx/). Select an engine and check the event beside it. **Copy task for agent** includes the call, where to place it, when to stop it and how to test it. For example, [fire wings in flight](https://tavlei.github.io/tavlei-fx/?fx=aura%2Fwings%3Afire&style=realistic&event=flight) start on takeoff and stop on landing or cancellation.

The skill covers runtime setup, asset delivery and tests. Search runs locally in English, Russian, Chinese and Japanese. You can also [read the catalog as Markdown](https://tavlei.github.io/tavlei-fx/llms.txt).

## Get a call over HTTP

[Browse the JSON index](https://tavlei.github.io/tavlei-fx/catalog/index.json) or fetch one ID directly. No install or API key is needed for lookup.

```sh
curl -fsSL https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.json
```

Choose a style in `variants`, then an element in its `examples`. The same entry contains `three.source`, `unity.source` and a link to preview the effect. Loops and statuses include cleanup calls. [Response format and examples](site/README.md#read-one-effect-as-json)

For the point in the game when the effect should play, request [`events.json`](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/missile/events.json) next to the effect record. [See a homing launch example](site/README.md#get-code-for-a-game-event).

## CLI and MCP

With Node.js 22.23 or later and npm, try a single call without a checkout.

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz tavlei-fx find "ice ring on landing" --code three
```

From a checkout after `npm ci`, run the CLI directly.

```sh
npx tavlei-fx find "огненные крылья" --code three
npx tavlei-fx find "ice ring on landing" --code three
npx tavlei-fx show projectile/missile:fire --event launch --json
npx tavlei-fx list --role shield
```

The [gameplay examples](tools/cli/README.md#connect-a-game-event) use the actual landing point or a moving target. [Open the ice ring on landing](https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&style=toon&event=landing).

For three.js, [export the landing effect](tools/cli/README.md#export-one-effect-for-threejs) in a directory of your game. This creates `tavlei-nova-ring-toon-ice.mjs` next to your code. Import it with `three@0.187.0`. The example works without downloading any artwork.

```sh
npx --yes --package=https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-tools-0.1.0-preview.7.tgz tavlei-fx module nova/ring:ice --style toon --event landing
```

### Local MCP server

Tavlei FX includes a read-only Model Context Protocol (MCP) server. It runs over stdio and searches the packaged catalog locally. For a client that uses `mcpServers`, add the `tavlei-fx` entry alongside any existing servers. The first run downloads the pinned tools archive through npm.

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

Restart the client and ask it to use `find_effect` with `{"phrase":"fireball","limit":1}`. The first result should be `projectile/orb` with JavaScript and C# examples. Use `show_effect` for variants and assets, `list_effects` to browse a role, or `list_combos` and `show_combo` for layered scenes.

[Desktop MCP bundle (unsigned)](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-0.1.0-preview.7.mcpb) · [Install locally and see all five tools](tools/cli/README.md#connect-over-stdio). The game needs its own runtime.

In an image-capable desktop client, call `show_effect` with `{"id":"aura/wings:fire","frames":true}` to [compare both styles offline](tools/cli/README.md#desktop-bundle). The compact npm package returns a link to the selected palette’s PNG in `example.poster`.

### Access and removal

- The skill is a set of instructions. It uses the tools and permissions of the coding agent you run. For a manual import, use the agent’s skill manager to remove it. To remove a CLI project installation, run `npx skills remove tavlei-fx` in the same project. Add `--global` only for a global installation.
- Search and the five MCP tools read the bundled catalog locally. Disable the desktop extension or remove the `tavlei-fx` entry from the MCP client configuration and restart that client. If you installed the tools with npm, `npm uninstall tavlei-fx-tools` removes that package.
- The `module` command writes one new file in the selected directory. Only `--fetch` requests artwork from GitHub. For offline artwork use a matching local `--assets` directory. To detach an effect, remove the game hook and imports, then remove the generated module once nothing uses it.

Removing the skill or the tools leaves your game code and runtime packages in place.

## three.js

### Try one effect

[Choose the ice ring on landing](https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&style=toon&event=landing) and select **Download .mjs**. Save the file next to your game code. It includes the effect, its assets and a local runtime. Your project supplies `three@0.187.0`. The file starts with your selected call. **Copy module task** gives a coding agent instructions for that file.

```js
import { createFx } from './tavlei-nova-ring-toon-ice.mjs'

const fx = await createFx({ scene, camera, renderer })

function onLand(landingPoint) {
  fx.play('nova/ring:ice', { at: landingPoint, style: 'toon' })
}
```

Pass the ground contact as an `[x, y, z]` array in world space. Call `fx.update(dt)` once per frame in seconds before rendering and `fx.dispose()` when leaving the scene. [Module setup and limits](skills/tavlei-fx/references/threejs.md#use-one-downloaded-module)

### Install the full library

Install the full web preview in your project from the public GitHub release. You can use this command without cloning the repository.

```sh
npm install three@0.187.0 https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/tavlei-fx-0.1.0-preview.7.tgz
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

To reproduce the web archive from a checkout, run `npm ci`, `npm run web:archive -- 0.1.0-preview.7` and `npm run test:web-archive -- out/tavlei-fx-0.1.0-preview.7.tgz`. The test installs the archive in a temporary Vite app and plays a fire orb that triggers a blizzard.

## Unity

Download the [Unity preview package](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/com.tavlei.fx-0.1.0-preview.7.tgz). In a Unity 6 project with URP active, open Package Manager and choose **Install package from tarball**. Select the downloaded `.tgz`. Keep it available to the project.

For a checkout, use **Install package from disk** with `runtimes/unity/package.json`. Install one copy of `com.tavlei.fx`. Save the script below as `Fireball.cs`, attach it to the player, assign an enemy in the Inspector and enter Play mode.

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

## Run the arena

[Try eight layered scenes](https://tavlei.github.io/tavlei-fx/#examples) or [open the 3D arena](https://tavlei.github.io/tavlei-fx/Tavlei-Arena.html?show=wings). To use it offline, run `npm ci` and `npm run arena:offline` in the checkout. Open `out/Start.html`.

## Start a standalone three.js demo

```sh
npm ci
npm run arena:starter -- Singularity ../singularity
cd ../singularity
npm install
npm run dev
```

[Defend a lighthouse in five waves](https://tavlei.github.io/tavlei-fx/harbor/). Replay a hit at its world position, compare effects and copy a three.js or Unity call for your agent. [Download the game and source](https://tavlei.github.io/tavlei-fx/harbor/Tavlei-FX-Harbor.zip) or get the [HTML5 build](https://tavlei.github.io/tavlei-fx/harbor/Tavlei-FX-Harbor-HTML5.zip).

[Browse 163 animated GLBs](https://tavlei.github.io/tavlei-fx/models/). Find an animation, jump to an event and copy a task for your agent. The [JSON index](https://tavlei.github.io/tavlei-fx/models/models.json) lists clip durations, sockets and direct gzip links. [Download the offline pack](https://tavlei.github.io/tavlei-fx/models/Tavlei-FX-Models.zip), open `Open.html` or run `node find.mjs Fire muzzle`. These preview models are under review. Meshes and textures are CC0, animations are MIT.

[Lead a moving target](https://tavlei.github.io/tavlei-fx/guides/lead-shot/). Compare the same shot with and without lead. Copy the three.js code or [download the working scene](https://tavlei.github.io/tavlei-fx/guides/lead-shot/Tavlei-FX-Lead-Shot.zip) with eight animated GLBs.

[Open the owl gate](https://tavlei.github.io/tavlei-fx/guides/owl-gate/). Reverse four animated GLBs from the Switches preview mid-motion. [Download the example](https://tavlei.github.io/tavlei-fx/guides/owl-gate/Tavlei-FX-Owl-Gate.zip) with the three.js helper and an offline player.

[Keep a ground ring visible](https://tavlei.github.io/tavlei-fx/guides/ground-contact/). Tilt the camera and compare three.js depth settings. Check that a raised step still hides the ring, then copy the material settings or the landing call.

[Attach wings to a moving player](https://tavlei.github.io/tavlei-fx/guides/moving-wings/). Move both mages, land and take off again. Copy the loop and cleanup code for three.js or Unity.

[Compare a timer and a hit event](https://tavlei.github.io/tavlei-fx/guides/projectile-impact/) on a moving target. Pause the shot, switch between three flight paths and copy the event code or share a frame.

For a projectile and impact in an existing game, [open Rune Break](https://tavlei.github.io/tavlei-fx/fiber/) and choose **View spell code**. Switch between three.js and Unity to see how the impact uses the projectile’s final position. [Download the editable starter](https://tavlei.github.io/tavlei-fx/fiber/Tavlei-FX-Rune-Break.zip) or [get the playable HTML5 build](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/Rune-Break-HTML5.zip).

For an offline player and an editable Vite project, open an effect in the [catalog](https://tavlei.github.io/tavlei-fx/catalog/) and choose **Download three.js ZIP**.

[Layer examples and selective exports](examples/README.md) · [React Three Fiber](examples/fiber) · [Downloadable packs](examples/README.md#take-one-into-a-game) · [Studies under review](https://tavlei.github.io/tavlei-fx/preview/)

## Inside the library

The [effect sources](effects) compile to FXIR, a shared [effect format](spec) read by the [web](runtimes/web) and [Unity](runtimes/unity) runtimes. Check an effect in your target engine and camera before shipping. A web preview alone cannot establish visual parity.

[Authoring rules](AGENTS.md) · [Taxonomy](taxonomy) · [Material compiler](compiler) · [Render tools](tools/render) · [MIT license](LICENSE)

[Press kit and footage](https://tavlei.github.io/tavlei-fx/press/) · [Rebuild the website](examples/home/README.md) · [Rebuild the MCP tools](tools/cli/README.md#rebuild-and-verify) · [Verify the Unity package](skills/tavlei-fx/references/unity.md#verify-the-package)
