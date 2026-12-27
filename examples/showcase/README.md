# tavlei-fx showcase

A moonlit duel built with Three.js and the public Tavlei FX API. Drag to orbit the current combo, pinch with two fingers or scroll to zoom, and double-click to return to its original framing. Tab to the camera, then use the arrow keys to orbit, + and − to zoom, and Home to reset. Tab again to reach the controls. Replay keeps your angle. Selecting a different combo starts with its own camera. The scene uses procedural geometry and canvas textures.

```bash
# in the repo root
npm ci && npm run build -w tavlei-fx
cd examples/showcase
npm i && npm run dev
```

| Key | Action | Call |
|---|---|---|
| 1 | Fireball, sets the enemy on fire on hit | `fx.play('projectile/orb:fire', { from, to }).onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))` |
| 2 | Frost orb | `fx.play('projectile/orb:ice', { from, to })` |
| 3 | Sun Lance | `fx.play('sky_strike/orbital_beam:holy', { at, style: 'toon' })` |
| 4 | Arc Flurry | `fx.play('slash/combo:lightning', { from, to, style: 'toon' })` |
| 5 | Shield on/off | `const shield = fx.loop('shield/dome:arcane', at)` … `shield.stop()` |
| 6 | Eclipse | `fx.play('sky_strike/eclipse:dark', { at, style: 'toon' })` |
| 7 | Ember Spikes | `fx.play('ground_slam/spikes:fire', { at: [0, .025, 0], style: 'toon' })` |
| 8 | Thunderbolt | `fx.play('sky_strike/lightning_strike:lightning', { at })` |
| A | Autoplay | |
| P | Pause or resume animation and preset audio | |

With reduced motion enabled, the unlinked arena opens on a still frame. Choose a spell to play it or press P to start the reel. Shared spell links still play the requested effect. Reduced motion also holds the preset camera still. Turning the preference on during playback pauses the scene. The capture API keeps its original timing. While paused, the arena redraws after camera moves, resizes and scene changes. Run `node examples/showcase/check-idle.mjs` after rebuilding the offline arena to check WebGL draw calls.

Select a number key and use AI prompt or Copy code. The snippets include example coordinates. For the fireball, supply the target's scene object as `enemy` so the burn follows it for three seconds. The shield example uses a fixed center. For a moving character, pass a child Object3D at chest height to `fx.loop`. Run `node examples/showcase/check-shortcuts.mjs` after rebuilding the offline arena.

URL options:
- `?renderer=webgpu` draws with `WebGPURenderer` (WebGL2 backend where WebGPU is missing).
- `?capture=<action,...>&w=640&h=360&cam=x,y,z,lookX,lookY,lookZ` hides the UI and steps time only through
  `window.__step(dt)`, for recordings. [`record-gifs.mjs`](record-gifs.mjs) uses it to write `docs/media/*.gif`.

The whole game-side integration is in [`main.ts`](main.ts): `createFx`, the calls above, and `fx.update(dt)` once per
frame.

## Share a spell

On a hosted arena, select any numbered spell except Shield and press Copy link.
Shield is a local toggle. Existing links with ?spell=beam, ?spell=slash and ?spell=coin still work. The recipient sees the selected spell once with autoplay off.
Copy code copies the displayed API example. Slow motion runs the scene at quarter speed locally.
From the repository root, after building the web package and installing Playwright Chromium, run
`node examples/showcase/check-links.mjs` to exercise sharing in a second tab at two viewport sizes.

## Effect library

Open Effects to browse the installed registry by name, category, style and element. Pick a row to play it.
From the search field, press Down or Up to enter the results. Use the arrow keys, Home or End to browse,
Enter to play, Tab to leave the results and Escape to close the library.
Replay restarts the selection, Stop clears the temporary preview. The eight named presets layer multiple
effects and use close-up cameras. Drag to return to the manual camera. Examples:

- `?show=wings` (Phoenix), `?show=meteor`, `?show=void`, `?show=frost`
- `?show=inferno` (Firestorm), `?show=gate` (Star Gate), `?show=bloom` (Life Bloom), `?show=tempest` (Tempest)
- `?fx=sky_strike/meteor&style=realistic&element=ice`

The library includes alternate palettes from the runtime, including neutral previews.
The generic placement in the arena is a preview, not engine parity approval.

## Hand off a catalogue effect

Choose an individual effect, style and element. AI prompt copies a three.js integration request for that selection. Copy code uses the preview coordinates, including both endpoints for travelling effects. Adapt those positions to your game and use an existing `fx` instance. Run `node examples/showcase/check-single.mjs` after rebuilding the offline arena to check the handoff.

## Remix a combo

Open a named preset and choose Layers. Copy starter command creates a command for the exact selection. Run it from a Tavlei FX checkout after `npm ci`, then run `npm install` and `npm run dev` inside the new folder. Use Copy AI prompt to paste a three.js integration request into your coding agent. The prompt includes the exact selection for the Tavlei FX MCP tool `show_combo` and equivalent CLI commands for agents using a local checkout. Both paths use only the active layers. Toggle individual effects or use Restore all.
At least one layer stays enabled. Replay, Copy code and Copy preset (Copy link when hosted)
all use the current selection. For example, `?show=void&layers=101` keeps the black hole and
shockwave without the ground portal. Bit order follows the layer list. Invalid masks reset to all layers.

Paste the calls into a scene with an existing `fx` instance. Coordinates are in arena world units.
Keep calling `fx.update(dt)` through the fade after stopping the loop handles.
The snippets contain the visual layers only. Firestorm and Tempest offer optional opening
audio on full presets. Click Sound to enable it and replay. Partial mixes are silent.
See [audio credits](audio/sources.md).

## Verify combo exports

From the checkout root, run `npm run test:arena` after `npm ci`. The same tests run at the start of `npm test`. They compare the preview calls with the generated module for every nonempty layer selection, including translated positions, impacts and loop cleanup. They also check command generation, starter files and rebuild behavior. These checks use a recording stub and do not render frames.

From the checkout root after `npm ci`, install Chromium once and run the offline suite.

```sh
npx playwright install chromium
npm run test:arena:offline
```

This rebuilds the offline files in `out/` and runs the browser checks one at a time. Coverage includes presets and remixes, MCP handoff, clipboard fallback, keyboard and touch controls, reduced motion, invalid links and graphics recovery. The command stops at the first failure. To retry one check against the same build, run the script printed after `Running`, for example `node examples/showcase/check-agent.mjs`.

For hosted links, follow the showcase setup above through dependency installation, then run `node examples/showcase/check-links.mjs` from the checkout root. It starts its own local Vite server.

For a built standalone project, see [the production preview checks](../../README.md#start-a-standalone-threejs-demo).

If the renderer cannot start, the arena offers Retry and selectable text for a starter command and coding agent prompt. Shared combo links preserve the chosen layers. Run `node examples/showcase/check-fallback.mjs` after the offline build to test this path in Chromium with WebGL disabled.

## Embed the arena

Run `node scripts/arena-pages.mjs --embed` from the repository root after `npm ci`.
Serve the contents of `out/arena-embed/` over HTTPS or archive them with `index.html`
at the ZIP root for an HTML game host. The scene starts on Singularity unless the URL
requests another selection. Shared links point to the public arena. The embedded page
fetches textures locally on demand. Keep its license notices and provenance records.
Use `node examples/showcase/check-embed.mjs` to check a sandboxed iframe at desktop
and phone widths after building the embed.
