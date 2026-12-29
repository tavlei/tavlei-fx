# Black hole · Vortex / tornado | Tavlei FX

Black hole · Vortex / tornado · Realistic / Toon · Dark · Void · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/black_hole/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/black_hole

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/black_hole/events.json)

## Realistic

void

three.js

```js
const handle = fx.loop('vortex/black_hole:void', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/black_hole", transform, element: "void", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/black_hole/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/black_hole/realistic.fx.json)

Duration  5.5 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/void_tendrils_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/void_tendrils_r5_s705.png.provenance.json)

## Toon

dark, void

three.js

```js
const handle = fx.loop('vortex/black_hole:dark', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/black_hole", transform, element: "dark", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/black_hole/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/black_hole/toon.fx.json)

Duration  2.95 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## More in this family

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
