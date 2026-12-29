# Stat up · Level up | Tavlei FX

Stat up · Level up · Toon · Nature · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/stat_up/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/stat_up

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/stat_up/events.json)

## Toon

nature, neutral

three.js

```js
fx.play('level_up/stat_up:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/stat_up", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/stat_up/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/stat_up/toon.fx.json)

Duration  1.5 s
Phases  anticipation → impact → linger

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## More in this family

- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/skill_unlock/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/evolve/index.md)
- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/pillar/index.md)
- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
