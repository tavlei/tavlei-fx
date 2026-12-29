# Sigil · Magic circle / rune | Tavlei FX

Sigil · Magic circle / rune · Toon · Arcane · Dark · Fire · Holy · Ice · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/sigil/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/sigil

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/sigil/events.json)

## Toon

arcane, dark, fire, holy, ice, nature

three.js

```js
fx.play('magic_circle/sigil:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/sigil", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/sigil/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/sigil/toon.fx.json)

Duration  1.6 s
Phases  anticipation → hold → dissipation

## More in this family

- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ground/index.md)
- [magic_circle/summon · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/summon/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/vertical/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
