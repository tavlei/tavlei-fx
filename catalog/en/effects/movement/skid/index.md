# Skid · Movement polish | Tavlei FX

Skid · Movement polish · Toon · Earth · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/skid/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/skid

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/skid/events.json)

## Toon

earth

three.js

```js
fx.play('movement/skid:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/skid", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/skid/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/skid/toon.fx.json)

Duration  0.8 s
Phases  impact → dissipation

## More in this family

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/index.md)
- [movement/land · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/land/index.md)
- [movement/slide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/slide/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
