# Ring · Smoke / dust cloud | Tavlei FX

Ring · Smoke / dust cloud · Toon · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/ring/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/ring

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

fire, neutral

three.js

```js
fx.play('smoke_cloud/ring:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/ring", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/ring/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/ring/toon.fx.json)

Duration  2 s
Phases  anticipation → impact → linger → dissipation

## More in this family

- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/index.md)
- [smoke_cloud/signal · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/signal/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
