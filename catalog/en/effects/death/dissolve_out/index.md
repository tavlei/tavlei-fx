# Dissolve out · Death / disintegrate | Tavlei FX

Dissolve out · Death / disintegrate · Toon · Arcane · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/dissolve_out/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/dissolve_out

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/dissolve_out/events.json)

## Toon

arcane, fire, neutral

three.js

```js
fx.play('death/dissolve_out:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/dissolve_out", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/dissolve_out/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/dissolve_out/toon.fx.json)

Duration  1.3 s
Phases  impact → linger → dissipation

## More in this family

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/burn_away/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/index.md)
- [death/melt · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/melt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
