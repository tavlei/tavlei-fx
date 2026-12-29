# Burn · Status effect | Tavlei FX

Burn · Status effect · Toon / Realistic / Stylized realistic · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/burn/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/burn

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/burn/events.json)

## Toon

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## Realistic

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "realistic");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Stylized realistic

fire

three.js

```js
const handle = fx.status(target, 'status/burn:fire', { seconds: 3, style: 'stylized_realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/burn", seconds: 3f, element: "fire", style: "stylized_realistic");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/stylized_realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/burn/stylized_realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/flipbooks/k6lite/toon_fire_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_a_s702.png.provenance.json)

## More in this family

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/dissolve/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/madness/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
