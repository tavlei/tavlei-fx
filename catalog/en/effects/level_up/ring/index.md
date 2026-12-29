# Ring · Level up | Tavlei FX

Ring · Level up · Toon / Realistic · Arcane · Holy · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/ring/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/ring

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/ring/events.json)

## Toon

arcane, holy

three.js

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/ring", transform.position, element: "holy", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/toon.fx.json)

Duration  2 s
Phases  anticipation → impact → linger

## Realistic

holy

three.js

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/ring", transform.position, element: "holy", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/ring/realistic.fx.json)

Duration  2.2 s
Phases  anticipation → impact → linger

### Asset provenance

- [textures/flipbooks/k6lite/ring_ellipse_r5_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ellipse_r5_s701.png.provenance.json)

## More in this family

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/pillar/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
