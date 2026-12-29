# Footstep · Movement polish | Tavlei FX

Footstep · Movement polish · Toon · Earth · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/footstep

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/events.json)

## Toon

earth, water

three.js

```js
fx.play('movement/footstep:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/footstep", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/footstep/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/footstep/toon.fx.json)

Duration  0.72 s
Phases  impact → dissipation

## More in this family

- [movement/land · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/land/index.md)
- [movement/skid · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/skid/index.md)
- [movement/slide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/slide/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
