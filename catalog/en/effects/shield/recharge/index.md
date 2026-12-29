# Recharge · Shield / barrier | Tavlei FX

Recharge · Shield / barrier · Toon · Lightning · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/recharge/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/recharge

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/recharge/events.json)

## Toon

lightning, tech

three.js

```js
fx.play('shield/recharge:lightning', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("shield/recharge", transform.position, element: "lightning", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/recharge/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/recharge/toon.fx.json)

Duration  1.4 s
Phases  anticipation → impact → hold → dissipation

## More in this family

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/index.md)
- [shield/deflect · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/deflect/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
