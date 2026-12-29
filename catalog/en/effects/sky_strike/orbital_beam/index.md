# Orbital beam · Sky strike / meteor | Tavlei FX

Orbital beam · Sky strike / meteor · Toon · Holy · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/orbital_beam/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/orbital_beam

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/orbital_beam/events.json)

## Toon

holy, neutral, tech

three.js

```js
fx.play('sky_strike/orbital_beam:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/orbital_beam", transform.position, element: "holy", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/orbital_beam/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/orbital_beam/toon.fx.json)

Duration  3 s
Phases  telegraph → travel → impact → hold → linger → dissipation

## More in this family

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/artillery/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
