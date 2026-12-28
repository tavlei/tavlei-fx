# Timing a projectile impact

[Try the moving target](https://tavlei.github.io/tavlei-fx/guides/projectile-impact/). Compare the fixed 500 ms delay with the projectile’s own hit event. Switch between Arc, Bolt and Homing. Pause just after the burst, change the target movement or drag the timeline. **Copy frame link** opens the selected time paused and preserves the trajectory, trigger, target movement and code language.

The example uses five toon definitions and the WebGL runtime. One simulation advances the target, shot and burst in 10 ms steps. The timer uses the same simulation clock so replay, pausing and slow motion affect both paths equally. The impact time comes from the projectile’s FXIR. Both follow-up effects start in their impact phase. The lesson illustrates visual timing. Damage and collision remain in the game.

## Run locally

From the checkout root with Node.js 22.23 or later and npm, run the following.

```sh
npm ci
npx playwright install chromium
npm run impact:pages
npm run test:impact
node --import tsx --test examples/impact/story.test.mjs
```

Serve `out/guides/projectile-impact/` under `/tavlei-fx/guides/projectile-impact/` beside the main site. The article is static and loads no external assets. It shows the poster and code if WebGL 2 is unavailable.

To recapture the public cover, run `node scripts/record-impact.mjs` after building. Then rebuild to include the updated JPEG. The screenshot uses the live renderer at 390 ms. `scripts/check-unity-calls.mjs` compiles the C# snippets against local Unity assemblies. Check visuals in the game before shipping.
