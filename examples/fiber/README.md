# Rune Break

**[Daily puzzle](https://tavlei.github.io/tavlei-fx/fiber/daily/)** · Everyone plays the same three rows. At 00:00 UTC a calendar button appears for the new puzzle, even if the tab has been idle. A round in progress keeps its date and moves until you choose to switch. Finish it to copy a result with a link to that date, without the solution. The game stores up to 31 best scores locally and also works without storage. Players choose when to copy and where to share. There is no account or scoreboard service.

**Sprint** · Cast Ember, Frost or Volt to match the ward. Use the buttons, press 1, 2 or 3, or use Z, X and C with one hand. Both sets of keys also work in the puzzles. The first shot starts the clock. Each matching hit breaks one of nine runes. A miss costs time and leaves the same target in place. Your best time stays in this browser.

**[Twelve seals](https://tavlei.github.io/tavlei-fx/fiber/?seal=1)** · Clear the rows from left to right. A spell removes one leading rune from every row that starts with it. Try to match the minimum cast count shown under **Perfect**. Use **Undo** to take back a move or **Hint** for the next move on a shortest path from here. Select the seal number to open the map, revisit a level or copy its link. There is no timer in this mode.

[Play online](https://tavlei.github.io/tavlei-fx/fiber/) · [Tavlei FX on GitHub](https://github.com/tavlei/tavlei-fx)

## Take a spell into a game

Choose **View spell code** (**Spell code** in a short iframe) before the first shot or **Use these spells** after the round. Pick Ember, Frost or Volt and select three.js or Unity C#. Copy a call or give your coding agent the paired projectile and impact task.

For a volley select **Hit multiple targets**. In [seal five](https://tavlei.github.io/tavlei-fx/fiber/?seal=5), try Volt first. Frost then hits three targets in one cast. The snippet starts a separate impact at each point and calls `onAllHits` once after the final arrival. Validate the target list before casting. If your game can cancel shots, clear the pending action on cancellation.

Both examples use the hit position supplied by the projectile. Keep collision and damage in the game. Check a second cast with a moving target. The browser demo uses three.js. The Unity 6 URP examples need the [Unity preview runtime](https://github.com/tavlei/tavlei-fx#unity).

## Play in your language

Use the globe in the header to switch between [English](https://tavlei.github.io/tavlei-fx/fiber/?seal=1&lang=en), [日本語](https://tavlei.github.io/tavlei-fx/fiber/?seal=1&lang=ja), [简体中文](https://tavlei.github.io/tavlei-fx/fiber/?seal=1&lang=zh) and [Русский](https://tavlei.github.io/tavlei-fx/fiber/?seal=1&lang=ru). The current board and score stay in place. A shared puzzle link opens that seal from the beginning in the selected language.

The interface follows the browser language by default. Set `?lang=en`, `?lang=ja`, `?lang=zh` or `?lang=ru` on an embedded game to choose the language. Spell identifiers and code stay the same across all four languages.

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

## Host the game in an iframe

In the generated starter, run `npm run html5` to create `Rune-Break-HTML5.zip`. Upload that ZIP as the playable build on an HTML5 game host such as itch.io. It contains `index.html` at the root, a second entry at `daily/index.html`, the engine, spells, artwork and license notices. The host serves all game files from the same folder. No CDN is required.

Start with a 960 × 540 frame and allow fullscreen on mobile. The first cast starts the clock. Players can still play if the host blocks browser storage or clipboard access. In that case, scores do not persist and players can select the text to copy it. The source, catalog and shared puzzle links open in a new tab when the host permits it.

To make another build, choose a new filename with `npm run html5 -- game-v2.zip`. The command leaves an existing archive untouched.

## Screenshots and gameplay footage

[Press kit](https://tavlei.github.io/tavlei-fx/fiber/press/) · [Japanese notes](https://tavlei.github.io/tavlei-fx/fiber/press/#ja)

## Reuse the effects

- In `main.jsx`, the Effects component gets the existing scene, camera and renderer from React Three Fiber. It steps one FX instance in `useFrame`, disposes it on unmount and uses the projectile's `onHit` to start the impact when the visual reaches its target. The round clock measures real elapsed time between casts and hits, including time in a background tab.
- `Stage.jsx` creates the islands, mage, target and background. The rune on the 3D target and the button use the same SVG path.
- `daily.mjs` derives the board from the UTC date. The shared link includes a date and language. It contains no score, player identifier or solution. Use `/daily/` in the development server to start directly in this mode.
- `puzzles.mjs` contains the twelve layouts, the move and hint logic and the volley function. The game never assumes that the first projectile launched is the first to land.
- `spells.mjs` pairs each shot with an impact. The starter contains only eight effect definitions. Edit the selection in the full checkout, then regenerate into another folder to include new assets.
- Keep the generated `effects.json`, `fx-textures.mjs` Vite plugin and compact runtime together. The single frost texture lives inside the package with its source record.
- In reduced motion mode the scene rests between casts. A shot invalidates frames through the last particle's fade.

The code is MIT licensed. See LICENSE. The starter was built with AI assistance. A production build includes third-party notices in `dist/licenses.md`.
