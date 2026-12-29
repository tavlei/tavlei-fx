# Totem · Summon | Tavlei FX

Totem · Summon · Toon · Arcane · Dark · Holy · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/totem/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/totem

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/totem/events.json)

## Toon

arcane, dark, holy, nature

three.js

```js
fx.play('summon/totem:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/totem", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/totem/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/totem/toon.fx.json)

Duration  2 s
Phases  anticipation → impact → hold → dissipation

## More in this family

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/rise/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
