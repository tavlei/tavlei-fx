# Wave · Line / wave | Tavlei FX

Wave · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wave/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wave

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wave/events.json)

## Toon

earth, fire, ice, lightning, water, wind

three.js

```js
fx.play('line_wave/wave:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/wave", from: transform, to: target, element: "water", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.json)

Duration  1.9 s
Phases  anticipation → travel → impact → linger → dissipation

## More in this family

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/geysers/index.md)
- [line_wave/tidal · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/tidal/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
