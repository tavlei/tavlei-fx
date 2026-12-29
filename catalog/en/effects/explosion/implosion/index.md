# Implosion · Explosion | Tavlei FX

Implosion · Explosion · Toon · Dark · Void · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/implosion/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/implosion

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/implosion/events.json)

## Toon

dark, void

three.js

```js
fx.play('explosion/implosion:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/implosion", transform.position, element: "dark", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/implosion/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/implosion/toon.fx.json)

Duration  3 s
Phases  anticipation → impact → hold → linger → dissipation

## More in this family

- [explosion/magic · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/magic/index.md)
- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/barrel/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
