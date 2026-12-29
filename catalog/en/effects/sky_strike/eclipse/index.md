# Eclipse · Sky strike / meteor | Tavlei FX

Eclipse · Sky strike / meteor · Toon · Dark · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/eclipse/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/eclipse

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/eclipse/events.json)

## Toon

dark

three.js

```js
fx.play('sky_strike/eclipse:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/eclipse", transform.position, element: "dark", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/eclipse/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/eclipse/toon.fx.json)

Duration  1.51 s
Phases  anticipation → impact → hold

### Asset provenance

- [textures/toon/umbra.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/umbra.png.provenance.json)
- [textures/toon/shadow.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shadow.png.provenance.json)

## More in this family

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/artillery/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
