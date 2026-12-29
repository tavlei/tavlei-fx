# Ink splat · Screen effect | Tavlei FX

Ink splat · Screen effect · Toon · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/ink_splat/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/ink_splat

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/ink_splat/events.json)

## Toon

poison, water

three.js

```js
fx.play('screen/ink_splat:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/ink_splat", transform.position, element: "poison", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.json)

Duration  1.5 s
Phases  anticipation → impact → dissipation

## More in this family

- [screen/poison_haze · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/poison_haze/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
