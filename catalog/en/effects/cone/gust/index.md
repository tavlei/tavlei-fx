# Gust · Cone / breath | Tavlei FX

Gust · Cone / breath · Toon · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/gust/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/gust

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/gust/events.json)

## Toon

wind

three.js

```js
const handle = fx.loop('cone/gust:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/gust", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/gust/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/gust/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro

## More in this family

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/breath/index.md)
- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/flamethrower/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/sonic/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/spray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
