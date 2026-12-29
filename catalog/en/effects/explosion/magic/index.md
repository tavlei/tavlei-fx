# Magic · Explosion | Tavlei FX

Magic · Explosion · Toon / Stylized realistic · Arcane · Dark · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/magic/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/magic

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/magic/events.json)

## Toon

arcane, dark, neutral

three.js

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/magic", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/magic/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/magic/toon.fx.json)

Duration  1.4 s
Phases  anticipation → impact → hold → linger → dissipation

## Stylized realistic

arcane

three.js

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'stylized_realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/magic", transform.position, element: "arcane", style: "stylized_realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/magic/stylized_realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/magic/stylized_realistic.fx.json)

Duration  1.8 s
Phases  impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/wan22/arcane_burst_s141.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/arcane_burst_s141.png.provenance.json)

## More in this family

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
