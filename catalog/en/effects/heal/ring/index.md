# Ring · Heal | Tavlei FX

Ring · Heal · Toon · Arcane · Holy · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/ring

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/events.json)

## Toon

arcane, holy, nature

three.js

```js
fx.play('heal/ring:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/ring", transform.position, element: "holy", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/ring/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/ring/toon.fx.json)

Duration  1.4 s
Phases  impact → hold → dissipation

## More in this family

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/revive/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
