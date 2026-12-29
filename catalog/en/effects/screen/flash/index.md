# Flash · Screen effect | Tavlei FX

Flash · Screen effect · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/flash

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/events.json)

## Toon

neutral

three.js

```js
fx.play('screen/flash:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/flash", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/flash/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/flash/toon.fx.json)

Duration  0.66 s
Phases  anticipation → impact → dissipation

## More in this family

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/speed_lines/index.md)
- [screen/transition · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/transition/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
