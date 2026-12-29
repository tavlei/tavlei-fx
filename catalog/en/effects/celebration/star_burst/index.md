# Star burst · Celebration / fireworks | Tavlei FX

Star burst · Celebration / fireworks · Toon · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/star_burst/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  celebration/star_burst

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/star_burst/events.json)

## Toon

fire, neutral

three.js

```js
fx.play('celebration/star_burst:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("celebration/star_burst", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/star_burst/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/star_burst/toon.fx.json)

Duration  1.5 s
Phases  anticipation → impact → linger

## More in this family

- [celebration/coin_shower · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/coin_shower/index.md)
- [celebration/balloons · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/balloons/index.md)
- [celebration/confetti · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/confetti/index.md)
- [celebration/fireworks · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/fireworks/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
