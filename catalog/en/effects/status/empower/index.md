# Empower · Status effect | Tavlei FX

Empower · Status effect · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/empower/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/empower

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/empower/events.json)

## Toon

neutral

three.js

```js
const handle = fx.status(target, 'status/empower:neutral', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/empower", seconds: 3f, element: "neutral", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/empower/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/empower/toon.fx.json)

Duration  2 s
Phases  loop → proc

## More in this family

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/focus/index.md)
- [status/invisible · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/invisible/index.md)
- [status/marked · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/marked/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
