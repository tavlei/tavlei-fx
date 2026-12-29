# Regen · Status effect | Tavlei FX

Regen · Status effect · Toon / Realistic · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/regen/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/regen

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/regen/events.json)

## Toon

nature

three.js

```js
const handle = fx.status(target, 'status/regen:nature', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/regen", seconds: 3f, element: "nature", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/regen/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/regen/toon.fx.json)

Duration  2.6 s
Phases  loop → outro → proc

## Realistic

nature

three.js

```js
const handle = fx.status(target, 'status/regen:nature', { seconds: 3, style: 'realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/regen", seconds: 3f, element: "nature", style: "realistic");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/regen/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/regen/realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## More in this family

- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/root/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
