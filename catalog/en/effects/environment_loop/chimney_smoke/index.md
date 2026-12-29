# Chimney smoke · Environment loop | Tavlei FX

Chimney smoke · Environment loop · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/chimney_smoke/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/chimney_smoke

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/chimney_smoke/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('environment_loop/chimney_smoke:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/chimney_smoke", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

## More in this family

- [environment_loop/dust_motes · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/dust_motes/index.md)
- [environment_loop/light_shafts · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/light_shafts/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
