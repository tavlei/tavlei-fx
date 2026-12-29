# Haze · Weather | Tavlei FX

Haze · Weather · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/haze

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('weather/haze:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/haze", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/haze/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/haze/toon.fx.json)

Duration  24.5 s
Phases  intro → loop → outro

## More in this family

- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
