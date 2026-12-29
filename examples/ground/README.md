# Keep a landing ring on the floor

[Compare two depth settings](https://tavlei.github.io/tavlei-fx/guides/ground-contact/). Both views show one `nova/ring` simulation. The camera, ground height, particle seed and frame match. Only the material changes between draws.

1. Tilt the camera. Look for gaps as the floor and the transparent ring compete for the same depth. How much you see depends on the GPU and resolution.
2. Choose [Depth test off](https://tavlei.github.io/tavlei-fx/guides/ground-contact/?compare=through&element=fire). Watch where the ring crosses the step. Toggle the step to see how much of the ring it should hide.
3. Drag the time slider to inspect a frame. **Copy link** pauses the preview and includes the camera angle, comparison, step, element and frame in the link.

## Use it in a game

Call `fx.play('nova/ring:ice', { at: landingPoint, style: 'toon' })` once when the player touches down. Pass the contact point in world coordinates. The three.js runtime applies a small depth offset to transparent horizontal particles. Keep the marker level with a flat floor. A slope or uneven terrain needs its own surface alignment.

For a custom transparent marker, try the [material settings](ground.mjs) in the example. Check a close-up and a shallow viewing angle with nearby geometry. A large bias can make the marker draw through thin obstacles.

## Rebuild

After `npm ci`, run the following from the repository root with the Playwright Chromium and WebKit browsers available.

```sh
npm run ground:pages
npm run test:ground
```

Serve `out/guides/ground-contact/` over HTTP. The browser checks load the local build, run both comparisons and test the fallback with WebGL disabled. To update the still, run `node scripts/record-ground.mjs` after the first build and rebuild the page.
