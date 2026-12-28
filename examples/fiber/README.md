# Rune Break

Cast Ember, Frost or Volt to match the ward. Use the buttons or press 1, 2 or 3. The first shot starts the clock. Each matching hit breaks one of nine runes. A miss costs time and leaves the same target in place. Your best time stays in this browser.

[Play online](https://tavlei.github.io/tavlei-fx/fiber/) · [Tavlei FX on GitHub](https://github.com/tavlei/tavlei-fx)

## Take a spell into a game

Choose **View spell code** (**Spell code** in a short iframe) before the first shot or **Use these spells** after the round. Pick Ember, Frost or Volt and select three.js or Unity C#. Copy a call or give your coding agent the paired projectile and impact task.

Both examples use the hit position supplied by the projectile. Keep collision and damage in the game. Check a second cast with a moving target. The browser demo uses three.js. The Unity 6 URP examples need the [Unity preview runtime](https://github.com/tavlei/tavlei-fx#unity).

## Run the example

Use Node.js 22.23 or newer and npm. In the downloaded starter, run these commands beside `tavlei-fx.tgz`.

```sh
npm install
npm run dev
```

From a full Tavlei FX checkout, generate the same project from the repository root first. Use a new destination.

```sh
npm ci
npm run fiber:starter -- ../rune-break
cd ../rune-break
npm install
npm run dev
```

Run `npm test` to check the round logic. Use `npm run build` and `npm run preview` for a production build. The scene requires WebGL 2. There are no accounts, external assets or game services.

## Reuse the effects

- In `main.jsx`, the Effects component gets the existing scene, camera and renderer from React Three Fiber. It steps one FX instance in `useFrame`, disposes it on unmount and uses the projectile's `onHit` for hit detection. The round clock measures real elapsed time between casts and hits, including time in a background tab.
- `Stage.jsx` creates the islands, mage, target and background. The rune on the 3D target and the button use the same SVG path.
- `spells.mjs` pairs each shot with an impact. The starter contains only eight effect definitions. Edit the selection in the full checkout, then regenerate into another folder to include new assets.
- Keep the generated `effects.json`, `fx-textures.mjs` Vite plugin and compact runtime together. The single frost texture lives inside the package with its source record.
- In reduced motion mode the scene rests between casts. A shot invalidates frames through the last particle's fade.

The code is MIT licensed. See LICENSE. The starter was built with AI assistance. A production build includes third-party notices in `dist/licenses.md`.
