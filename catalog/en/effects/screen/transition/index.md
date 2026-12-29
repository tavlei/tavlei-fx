# Transition · Screen effect | Tavlei FX

Transition · Screen effect · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/transition/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/transition

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/transition/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('screen/transition:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("screen/transition", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/transition/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/transition/toon.fx.json)

Duration  1.27 s
Phases  intro → loop → outro

## More in this family

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/speed_lines/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
