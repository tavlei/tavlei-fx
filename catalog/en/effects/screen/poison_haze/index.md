# Poison haze · Screen effect | Tavlei FX

Poison haze · Screen effect · Toon · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/poison_haze/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/poison_haze

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/poison_haze/events.json)

## Toon

poison

three.js

```js
const handle = fx.loop('screen/poison_haze:poison', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("screen/poison_haze", transform, element: "poison", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/poison_haze/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/poison_haze/toon.fx.json)

Duration  5.1 s
Phases  loop → outro

## More in this family

- [screen/ink_splat · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/ink_splat/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
