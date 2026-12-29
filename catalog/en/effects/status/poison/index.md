# Poison · Status effect | Tavlei FX

Poison · Status effect · Toon / Realistic · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/poison

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/events.json)

## Toon

neutral, poison

three.js

```js
const handle = fx.status(target, 'status/poison:poison', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/poison", seconds: 3f, element: "poison", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/poison/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/poison/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## Realistic

poison

three.js

```js
const handle = fx.status(target, 'status/poison:poison', { seconds: 3, style: 'realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/poison", seconds: 3f, element: "poison", style: "realistic");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/poison/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/poison/realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)

## More in this family

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/plague/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
