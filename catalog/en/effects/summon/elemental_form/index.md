# Elemental form · Summon | Tavlei FX

Elemental form · Summon · Toon · Earth · Fire · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/elemental_form/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/elemental_form

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/elemental_form/events.json)

## Toon

earth, fire, water

three.js

```js
fx.play('summon/elemental_form:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/elemental_form", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/elemental_form/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/elemental_form/toon.fx.json)

Duration  2 s
Phases  anticipation → impact → hold → dissipation

## More in this family

- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/clone/index.md)
- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/rise/index.md)
- [summon/swarm · Summon](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/swarm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
