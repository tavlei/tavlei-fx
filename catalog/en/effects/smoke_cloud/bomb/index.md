# Bomb · Smoke / dust cloud | Tavlei FX

Bomb · Smoke / dust cloud · Toon / Realistic · Neutral · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/bomb

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/events.json)

## Toon

neutral, poison

three.js

```js
fx.play('smoke_cloud/bomb:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/bomb", transform.position, element: "poison", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/bomb/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/bomb/toon.fx.json)

Duration  2.4 s
Phases  anticipation → impact → linger → dissipation

## Realistic

neutral

three.js

```js
fx.play('smoke_cloud/bomb:neutral', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/bomb", transform.position, element: "neutral", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/bomb/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/bomb/realistic.fx.json)

Duration  2.6 s
Phases  impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## More in this family

- [smoke_cloud/fumes · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/fumes/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
