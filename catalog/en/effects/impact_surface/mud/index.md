# Mud · Surface impact | Tavlei FX

Mud · Surface impact · Toon · Earth · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/mud/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/mud

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/mud/events.json)

## Toon

earth, water

three.js

```js
fx.play('impact_surface/mud:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact_surface/mud", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/mud/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact_surface/mud/toon.fx.json)

Duration  1.4 s
Phases  impact → linger → dissipation

### Asset provenance

- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)

## More in this family

- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/dirt/index.md)
- [impact_surface/sand · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/sand/index.md)
- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/bullet/index.md)
- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact_surface/concrete/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
