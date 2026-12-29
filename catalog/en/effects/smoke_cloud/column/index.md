# Column · Smoke / dust cloud | Tavlei FX

Column · Smoke / dust cloud · Toon / Realistic · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/column

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/events.json)

## Toon

fire, neutral

three.js

```js
fx.play('smoke_cloud/column:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/column", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/column/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/column/toon.fx.json)

Duration  2.6 s
Phases  release → hold → dissipation

## Realistic

neutral

three.js

```js
fx.play('smoke_cloud/column:neutral', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/column", transform.position, element: "neutral", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/column/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/column/realistic.fx.json)

Duration  3 s
Phases  release → hold → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_column_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_column_r5_s704.png.provenance.json)

## More in this family

- [smoke_cloud/ring · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/ring/index.md)
- [smoke_cloud/signal · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/signal/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
