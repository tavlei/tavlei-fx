# Reverse linked GLB animations in three.js

[Pull the lever](https://tavlei.github.io/tavlei-fx/guides/owl-gate/), [inspect the locked gate](https://tavlei.github.io/tavlei-fx/guides/owl-gate/?at=3.505) or [download the offline example](https://tavlei.github.io/tavlei-fx/guides/owl-gate/Tavlei-FX-Owl-Gate.zip).

In the ZIP, extract the folder and open `Open.html` in a WebGL 2 browser. Move the slider or choose a marker to inspect one frame. The four models, scene and example code load locally. A copied frame link opens the web version.

## Integrate the switches

Copy `link-switches.mjs` and `models/` into your project. The setup in `source/setup.js` assumes an existing three.js scene named `scene`, a server at the asset root and three.js r187. See the same code on the example page. Call `lever(true)` on activation and `lever(false)` on release. Call `tick(dt)` with the game's simulation delta in seconds.

The four [Switches](https://tavlei.github.io/tavlei-fx/preview/?set=Switches) are animation studies in review. Each has two clips, `Activate` and `Reset`. The example samples `Activate` in both directions on a single clock. The separate `Reset` clip is for engines that prefer playing a complete return trip forwards.

- `go(true)` or `go(false)` sets the destination. It leaves the current pose intact.
- `update(seconds)` returns all crossed triggers in travel order. Each has a zero-based model index, the time of its cue on the shared clock and an active flag. At exactly the marker the switch is active. A backwards step below it releases the switch.
- `seek(seconds)` pauses at a clamped pose. It emits no events. Read `time >= steps[i].cue` to reconstruct a switch after a seek.
- `open` is true at the fully open endpoint until closing begins. The game still owns the collision checks, rewards and clearance needed to close safely.
- `dispose()` releases the animation mixers. Remove the roots and dispose of the geometry, textures and materials when the game stops using them.

Use a fresh root per instance. The helper reads `clip.userData.events` on the loaded clips. It leaves their tracks unmodified. The sky behind the gate and the illuminated paths are scenery in the example.

## Rebuild from the repository

Run `npm ci` and save the [Switches archive](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Switches.zip) as `out/Tavlei-FX-Switches.zip`. The guide pins the four GLB digests to the markers shown in the text.

```sh
node --test examples/gate/gate.test.mjs
node scripts/build-gate.mjs
node scripts/check-gate.mjs
```

Run `node scripts/record-gate.mjs` before the build to refresh the cover after changing the scenery. Both the recorder and the builder accept a local Switches ZIP as their first argument.

The code and animation use the MIT license. The authored meshes and textures are CC0. The ZIP includes the project's MIT text and the three.js license.
