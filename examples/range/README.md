# Lead a moving target in three.js

[Try the range](https://tavlei.github.io/tavlei-fx/guides/lead-shot/) or compare [a miss](https://tavlei.github.io/tavlei-fx/guides/lead-shot/?aim=now&at=1.361) with [a hit](https://tavlei.github.io/tavlei-fx/guides/lead-shot/?aim=ahead&at=1.361) at exactly the same time. [Download the example and all eight GLBs](https://tavlei.github.io/tavlei-fx/guides/lead-shot/Tavlei-FX-Lead-Shot.zip).

Extract the ZIP, then open `Open.html` locally in a browser with WebGL 2. The player loads its assets from `models.js`, so no local server is needed. Pick a tower and a target. Click **Arrival**, switch between **At release** and **Ahead**, then change the flight time. The gap is the distance from the projectile to the painted center at arrival. The time slider steps by one 60 Hz frame with the arrow keys or 100 ms with Shift. A copied link opens the same moment on the hosted page.

## Edit the example

With a recent Node.js LTS, run the following in the extracted folder. `npm run dev` starts Vite with the editable `index.html`. The prebuilt `Open.html` always runs the original offline version. If you want a static site, `npm run build` writes `dist/`.

```sh
npm install
npm test
npm run dev
```

## Use in a scene

Copy `plan-shot.mjs`, `range.mjs` and `models/` to your project. The starter `shot-example.mjs` uses three.js r187, ESM imports and GLBs served under `models/` relative to the page. **Copy code** on the example gives you a starter with your selected models, aim and flight time.

```js
import { makeShot, step } from './shot-example.mjs';

const attempt = await makeShot(scene);

function update(dt) {
  const point = step(attempt, dt, event => {
    // Each event contains its exact time in seconds and a world-space point.
    console.log(event.kind, event.time, event.point);
  });
  projectile.visible = !!point;
  if (point) projectile.position.copy(point);
}
```

Give `planShot` dedicated GLTFLoader results. The helper controls both mixers. Place the projectile in an untransformed scene or convert the world point to its parent's local space. The sling has an animated acorn. See `stage.js` in the ZIP to use that mesh in flight. For a new run with the same parameters, call `attempt.shot.seek(0)`. Call `attempt.shot.dispose()` on teardown and remove and release the GLB resources you own.

## Timing

- The [Sentries](https://tavlei.github.io/tavlei-fx/preview/?set=Sentries) and [Patrol](https://tavlei.github.io/tavlei-fx/preview/?set=Patrol) models are MIT previews in review. Read `Fire.userData.events.release` on the clip. Sample `muzzle` at release and `bullseye` at release plus the chosen flight time. Both are moving child nodes.
- On this straight rail the target moves at about 1.7 m/s. The painted mark bobs with the gait too. `placeTarget(root, seconds)` must set an absolute pose, including for nonsequential samples. Both parents must keep their transforms during a shot.
- For a fixed flight time `t`, aim at the chosen endpoint using `v = (end - start) / t + (0, g × t / 2, 0)`. Gravity points down, with magnitude 14 m/s². A different time changes the initial speed. This example assumes a predictable path and no drag.
- `advance(dt)` emits `release` followed by `hit` or `miss` as it crosses each instant. One step may emit both. `seek(seconds)` only sets a pose. The target root freezes at arrival so the gap stays visible. A shot within 19 cm triggers a 108 ms blend into `Hit`. Use gameplay for collision tests, obstacles and damage.

## Rebuild from the repository

Run `npm ci` at the repository root. Put the [Sentries ZIP](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Sentries.zip) and [Patrol ZIP](https://tavlei.github.io/tavlei-fx/preview/Tavlei-FX-Patrol.zip) in `out/` with their original names. The builder checks the input model hashes. The browser checks use Playwright and a headless WebGL 2 renderer.

```sh
node --test examples/range/range.test.mjs
node scripts/build-range.mjs
node scripts/check-range.mjs
node scripts/check-range.mjs --webkit
```

To refresh the cover, run `node scripts/record-range.mjs` before building. It reads the same two ZIPs.

The player and source ZIP are written to `out/guides/lead-shot/`. Keep both MIT license files when redistributing the player.
