# Tavlei FX · 96 animated dioramas

[Walk the map](https://tavlei.github.io/tavlei-fx/town/) · [Download every model](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-96-Dioramas.zip) · [GitHub](https://github.com/tavlei/tavlei-fx)

Extract the ZIP and open `Open.html` in a WebGL 2 browser. Keep the folders alongside it. Choose a district, select a building or a vehicle and drag to orbit. The arrow keys step through models. Escape returns to the map. Use **Play** if reduced motion is enabled.

## Put a model in a game

Import any file from `Models/` into a glTF 2.0 viewer or game project. Each GLB has an embedded texture for each material, a static base and a separate animated mesh. Play the animation named `Loop` with repeat enabled. The origin is at the centre of the base, Y points up and the front faces +Z. One unit represents one metre before scaling. The map adds roads and lighting.

GLB exports contain mesh animation. Lights, smoke and other particle layers are part of the [interactive studies](https://tavlei.github.io/tavlei-fx/preview/?set=Wonders). Open **Particle scene** and download that ZIP to keep the effect and its editable three.js source.

## Attribution

The mesh and texture inputs are CC0-1.0. The animation data and viewer use the MIT license. Keep `LICENSE.txt` with your distributed copies. See `models.json` for the original effect and `Provenance/` for the input records. Third-party notices for the viewer are included.

## Rebuild from the repository

Run `npm ci` in a checkout and build the [preview gallery](https://github.com/tavlei/tavlei-fx/tree/main/examples/previews) with the Guilds, Wonders, Outpost and Crossings sets. The four districts use 24 two-piece studies each.

```sh
node scripts/build-town.mjs out/preview out/town out/Tavlei-FX-96-Dioramas.zip
node scripts/check-town.mjs out/town out/Tavlei-FX-96-Dioramas.zip
```
