# Fumes · Smoke / dust cloud | Tavlei FX

Fumes · Smoke / dust cloud · Toon · Neutral · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/fumes/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/fumes

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/fumes/events.json)

## Toon

neutral, poison

three.js

```js
fx.play('smoke_cloud/fumes:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/fumes", transform.position, element: "poison", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/fumes/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/fumes/toon.fx.json)

Duration  2.6 s
Phases  impact → linger → dissipation

## More in this family

- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
