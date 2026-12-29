# Splatter · Liquid splash | Tavlei FX

Splatter · Liquid splash · Toon / Realistic · Blood · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splatter/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splatter

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splatter/events.json)

## Toon

blood, neutral, poison

three.js

```js
fx.play('splash/splatter:blood', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "blood", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/toon.fx.json)

Duration  1.4 s
Phases  anticipation → impact → linger → dissipation

## Realistic

poison

three.js

```js
fx.play('splash/splatter:poison', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/splatter", transform.position, element: "poison", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/splatter/realistic.fx.json)

Duration  2.6 s
Phases  anticipation → impact → linger → dissipation

## More in this family

- [splash/splash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splash/index.md)
- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
