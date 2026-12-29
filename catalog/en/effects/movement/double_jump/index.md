# Double jump · Movement polish | Tavlei FX

Double jump · Movement polish · Toon · Arcane · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/double_jump

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/events.json)

## Toon

arcane, wind

three.js

```js
fx.play('movement/double_jump:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/double_jump", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/double_jump/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/double_jump/toon.fx.json)

Duration  0.6 s
Phases  anticipation → release → dissipation

## More in this family

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/glide/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/hover/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/jump/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
