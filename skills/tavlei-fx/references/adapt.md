# Adapt an effect to the game

## Choose an authored look

From the checkout root, run `npx tavlei-fx show projectile/orb --json`. Read the styles from `authored` and look for the desired style and element together in `variants`. Check the same revision the game uses. The authoring catalog alone can include planned work.

For a cold projectile, try `projectile/orb:ice` with `style: "toon"`. A runtime palette tint may look different from a dedicated element variant. Preview it before describing it as a match. If a style is missing, choose an available one and say which you used. Only set a game-wide default style if every selected effect has it.

## Time a follow-up burst

For a visual sequence, chain `.onHit(({ position }) => …)` or `.OnHit(hit => …)` and start the burst at `position` or `hit.Position`. Straight and arc projectiles use the original aim point. Homing projectiles keep their launch position and keep reading a moving target. Pass a live object or Transform to follow one. Check the burst’s own anticipation phase. For an authoritative collision use the game’s hit point, and avoid playing the same burst from both events. [Compare all three paths](https://tavlei.github.io/tavlei-fx/guides/projectile-impact/).

## Move an emitter in a source checkout

In an authored `.fx.ts`, use `offsetOverPhase` for the emitter origin relative to its anchor. Given an `Emitter` named `roof`, this example lowers it from three units above the anchor, settles just below its resting height and comes back up to one unit.

```ts
roof.offsetOverPhase = [
  [[0, 0]],
  [[0, 3], [0.8, 0.94], [1, 1]],
  [[0, 0]],
];
```

Each axis is a curve of normalized phase time and distance in scene units. A single key holds its value. The emitter must have its own phase. Set `space: 'local'` for pieces that travel with the emitter. Set `space: 'world'` for dust left behind at each point. An aimed emitter turns the offset toward the target before spinning the mesh about its own pivot.

## Animate a mesh in a source checkout

In an authored `.fx.ts`, set `rotation3dOverPhase` on a local mesh emitter with its own phase. Each axis takes pairs of normalized phase time and degrees. For a wheel that makes two full turns around Z, use `rotation3dOverPhase: [[[0, 0]], [[0, 0]], [[0, 0], [1, 720]]]`. A single mesh stays in flight even when a frame takes longer than a key interval.

The XYZ angles apply in the emitter’s local frame after aiming. The particle’s initial `rotation3d` stays relative to that frame. The final angle holds until the phase restarts. For continuous loops match the first and last orientation. Use a compiler and runtime from the same revision with this field in the schema. The preview.2 packages predate it.

## Keep solid parts in front of one another

Use `render.blend: 'opaque'` on a plain mesh such as a solid roof or wall. It writes depth before the transparent particles, so the nearest face wins as the camera moves. The renderer ignores alpha, including transparent areas of the texture. For an entrance or exit, animate size or position. Keep smoke, cutouts, material stacks and trail emitters on their existing blend modes.

## Match the action

Use `npx tavlei-fx list --role explosion` to compare variants such as `explosion/small` and `explosion/large`. Check world scale, height and camera framing in the actual scene. Test at gameplay speed and during repeated casts. If the requested action has no suitable match, explain what is missing and propose a nearby effect or custom implementation. Keep generated files intact.
