# Checkpoint · In-world UI | Tavlei FX

Checkpoint · In-world UI · Toon · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/checkpoint/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/checkpoint

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/checkpoint/events.json)

## Toon

fire, neutral

three.js

```js
fx.play('world_ui/checkpoint:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("world_ui/checkpoint", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/checkpoint/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/checkpoint/toon.fx.json)

Duration  1.6 s
Phases  anticipation → impact → dissipation

## More in this family

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/capture_point/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
