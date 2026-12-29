# Thorn line · Line / wave | Tavlei FX

Thorn line · Line / wave · Toon · Earth · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/thorn_line/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/thorn_line

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/thorn_line/events.json)

## Toon

earth, nature

three.js

```js
fx.play('line_wave/thorn_line:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/thorn_line", from: transform, to: target, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.json)

Duration  2 s
Phases  anticipation → travel → impact → linger → dissipation

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## More in this family

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/fissure/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wave/index.md)
- [line_wave/burning_trail · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/burning_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
