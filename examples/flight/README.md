# Attach a loop to a moving player

[Try the two mages](https://tavlei.github.io/tavlei-fx/guides/moving-wings/). Change the height, land and take off again. Fire and Gold use the toon definition of `aura/wings`. Realistic uses the flame texture sheet. The browser example renders in three.js WebGL.

Both players use one shared FX instance. The left example reads the world position of a socket once at ground level. The right passes the child `Object3D` to `fx.loop`. The effect follows its world position every frame. The feathers simulate in local space. Sparks and loose smoke simulate in world space.

In a Unity 6 URP game, use the Unity C# tab, save the script as `FlightWings.cs` and assign a Transform on the back of the player. In either engine, keep one loop handle per player. Connect the start and stop calls to the existing gameplay events. Trigger a duplicate start, land, then cancel a second flight and check that every wing disappears. Confirm the placement in your game.

## Build and check

From the repository root with Node.js 22.23 or later and npm, run the following.

```sh
npm ci
npx playwright install chromium
npm run flight:pages
npm run test:flight
node --test examples/flight/flight.test.mjs
```

Serve `out/guides/moving-wings/` beside the main site. To update the poster, run `node scripts/record-flight.mjs` after building, then build again. The cover is a WebGL frame at 1.35 m. `scripts/check-unity-calls.mjs` compiles the three C# variants against the installed Unity assemblies.

The [offline catalog](../home/README.md#portable-catalog) includes this guide and [projectile timing](../impact/). It loads the two local texture sheets from the same files as the catalog. Shared links always open the public page.
