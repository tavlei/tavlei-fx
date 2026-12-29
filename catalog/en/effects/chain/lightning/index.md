# Lightning · Chain / bounce | Tavlei FX

Lightning · Chain / bounce · Toon · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/lightning/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/lightning

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/lightning/events.json)

## Toon

lightning

three.js

```js
fx.play('chain/lightning:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("chain/lightning", from: transform, to: target, element: "lightning", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/lightning/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/chain/lightning/toon.fx.json)

Duration  1 s
Phases  anticipation → travel → impact → dissipation

## More in this family

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/bounce/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/link/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/en/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
