# Mana restore · Heal | Tavlei FX

Mana restore · Heal · Toon · Arcane · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/mana_restore/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/mana_restore

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/mana_restore/events.json)

## Toon

arcane, neutral, water

three.js

```js
fx.play('heal/mana_restore:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/mana_restore", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/mana_restore/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/mana_restore/toon.fx.json)

Duration  1.6 s
Phases  anticipation → impact → hold → dissipation

## More in this family

- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/index.md)
- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/index.md)
- [heal/potion · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/potion/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
