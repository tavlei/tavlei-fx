# Fear · Status effect | Tavlei FX

Fear · Status effect · Toon · Dark · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/fear/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/fear

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/fear/events.json)

## Toon

dark

three.js

```js
const handle = fx.status(target, 'status/fear:dark', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/fear", seconds: 3f, element: "dark", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/fear/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/fear/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro → proc

## More in this family

- [status/blind · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/blind/index.md)
- [status/curse · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/curse/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/doom/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
