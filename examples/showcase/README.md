# tavlei-fx showcase

A moonlit duel built with Three.js and the public Tavlei FX API. Drag to orbit, scroll to zoom, and double-click to reset. The scene uses procedural geometry and canvas textures.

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
| 3 | Holy beam | `fx.play('beam/pillar:holy', { from, to })` |
| 4 | Sword slash | `fx.play('slash/arc', { from, to })` |
| 5 | Shield on/off | `const shield = fx.loop('shield/dome:arcane', at)` … `shield.stop()` |
| 6 | Coin pickup | `fx.play('pickup/coin', { at })` |
| 7 | Torches on/off | `fx.loop('environment_loop/torch:fire', at)` |
| 8 | Thunderbolt | `fx.play('sky_strike/lightning_strike:lightning', { at })` |
| A | Autoplay | |

URL options:
- `?renderer=webgpu` draws with `WebGPURenderer` (WebGL2 backend where WebGPU is missing).
- `?capture=<action,...>&w=640&h=360&cam=x,y,z,lookX,lookY,lookZ` hides the UI and steps time only through
  `window.__step(dt)`, for recordings. [`record-gifs.mjs`](record-gifs.mjs) uses it to write `docs/media/*.gif`.

The whole game-side integration is in [`main.ts`](main.ts): `createFx`, the calls above, and `fx.update(dt)` once per
frame.

## Share a spell

Select Fireball, Frost orb, Holy beam, Sword slash, Coin pickup or Thunderbolt and press Copy link.
Shield and torches are local toggles. The recipient sees the selected spell once with autoplay off.
Copy code copies the displayed API example. Slow motion runs the scene at quarter speed locally.
From the repository root, after building the web package and installing Playwright Chromium, run
`node examples/showcase/check-links.mjs` to exercise sharing in a second tab at two viewport sizes.

## Effect library

Open Effects to browse the installed registry by name, category, style and element. Pick a row to play it.
From the search field, press Down or Up to enter the results. Use the arrow keys, Home or End to browse,
Enter to play, Tab to leave the results and Escape to close the library.
Replay restarts the selection, Stop clears the temporary preview. The four named presets layer multiple
effects and use close-up cameras. Drag to return to the manual camera. Examples:

- `?show=wings` (Phoenix), `?show=meteor`, `?show=void`, `?show=frost`
- `?fx=sky_strike/meteor&style=realistic&element=ice`

The library includes alternate palettes from the runtime, including neutral previews.
The generic placement in the arena is a preview, not engine parity approval.
