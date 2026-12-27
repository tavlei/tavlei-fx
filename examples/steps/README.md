# Spellstep

[Play](https://tavlei.github.io/tavlei-fx/steps/) · [Download the standalone game and Vite project](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-Spellstep.zip)

You have three hearts to get through twelve attacks without repeats. Move the dot beneath the fox out of the marked area before impact. Tap or drag, or use the arrow keys or WASD. Press Escape to pause. Switch on **Extra time** for a slower round. A [link with a spell key](https://tavlei.github.io/tavlei-fx/steps/?spell=nested_diamonds) sets the opening attack.

## From the ZIP

Double-click `Play.html` to play offline. The same folder contains a Vue 3 project with all 25 PNGs. Use Node 22.12+ or Node 24 and run `npm ci`, then `npm run dev`. Run `npm test` for the pure rules and `npm run build` for a deployable `dist/` folder.

## Use the animation as the hit map

1. Each 6 × 4 sheet contains 24 frames, each 192 × 192. The last frame locks the full attack. During loading, `game.js` reads its alpha once per sheet. The red tint in `arena.js` keeps that same alpha.
2. A round uses the duration of the original telegraph as its starting point. The game adjusts it for difficulty, derives the frame from elapsed time, then tests one normalized point at impact. Values above 80 count as hits. The visible ring, exclamation mark and text give the player feedback before the hit.
3. The arena owns the frame clock, movement and drawing. It reports changes to the current spell, round, danger, result and hearts to `App.vue`. Unmounting the component aborts listeners and cancels the clock. Switching tabs pauses the game.
4. Replace any file in `public/` with your own sheet of the same dimensions. Keep the final tile transparent anywhere that should be safe. Set the base duration in `assets.json`. Edit `logic.mjs` to change speed, collision threshold or number of rounds.

## From a Tavlei FX checkout

Run these commands at the repository root. This path fetches the original images, checks their SHA-256 values and installs Vue in an isolated folder.

```sh
npm ci
node scripts/build-steps.mjs
unzip -qo out/Tavlei-FX-Spellstep.zip -d out/offline-steps
npx playwright install chromium
node scripts/check-steps.mjs
```

The script also accepts two local directories in order, a checkout at the study revision in `assets.json` and the root of the [sprite gallery](https://tavlei.github.io/tavlei-fx/sprites/). It writes the site to `out/steps/` and the editable archive to `out/Tavlei-FX-Spellstep.zip`.

The 24 procedural [Crossfire studies](https://github.com/tavlei/tavlei-fx/pull/508) and [fox familiar](https://tavlei.github.io/tavlei-fx/sprites/sheets/summon-familiar-realistic/Preview.html) are original Tavlei FX assets. Game and art are MIT licensed. The ZIP includes the project and Vue license notices.
