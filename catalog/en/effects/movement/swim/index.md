# Swim · Movement polish | Tavlei FX

Swim · Movement polish · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/swim/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/swim

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/swim/events.json)

## Toon

water

three.js

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/swim", transform.position, element: "water", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/swim/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/swim/toon.fx.json)

Duration  1 s
Phases  anticipation → impact → dissipation

## Realistic

water

three.js

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/swim", transform.position, element: "water", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/swim/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/swim/realistic.fx.json)

Duration  1.4 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/water_splash_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r5_s702.png.provenance.json)

## More in this family

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/index.md)
- [movement/wading · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/wading/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
