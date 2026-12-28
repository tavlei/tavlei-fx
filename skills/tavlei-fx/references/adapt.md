# Adapt an effect to the game

## Choose an authored look

From the checkout root, run `npx tavlei-fx show projectile/orb --json`. Read the styles from `authored` and look for the desired style and element together in `variants`. Check the same revision the game uses. The authoring catalog alone can include planned work.

For a cold projectile, try `projectile/orb:ice` with `style: "toon"`. A runtime palette tint may look different from a dedicated element variant. Preview it before describing it as a match. If a style is missing, choose an available one and say which you used. Only set a game-wide default style if every selected effect has it.

## Time a follow-up burst

For a visual sequence, chain `.onHit(({ position }) => …)` or `.OnHit(hit => …)` and start the burst at `position` or `hit.Position`. Straight and arc projectiles use the original aim point. Homing projectiles keep reading a moving target. Pass a live object or Transform to follow one. Check the burst’s own anticipation phase. For an authoritative collision use the game’s hit point, and avoid playing the same burst from both events. [Compare all three paths](https://tavlei.github.io/tavlei-fx/guides/projectile-impact/).

## Match the action

Use `npx tavlei-fx list --role explosion` to compare variants such as `explosion/small` and `explosion/large`. Check world scale, height and camera framing in the actual scene. Test at gameplay speed and during repeated casts. If the requested action has no suitable match, explain what is missing and propose a nearby effect or custom implementation. Keep generated files intact.
