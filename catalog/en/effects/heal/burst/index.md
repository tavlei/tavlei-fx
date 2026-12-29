# Burst · Heal | Tavlei FX

Burst · Heal · Toon / Realistic · Holy · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/burst

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/events.json)

## Toon

holy

three.js

```js
fx.play('heal/burst:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/burst", transform.position, element: "holy", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/toon.fx.json)

Duration  1.8 s
Phases  impact → dissipation

## Realistic

nature

three.js

```js
fx.play('heal/burst:nature', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/burst", transform.position, element: "nature", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/burst/realistic.fx.json)

Duration  2 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## More in this family

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/bloom/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
