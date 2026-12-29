# Fire whirl · Vortex / tornado | Tavlei FX

Fire whirl · Vortex / tornado · Toon · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/fire_whirl

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('vortex/fire_whirl:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/fire_whirl", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.json)

Duration  1.72 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/braid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/braid.png.provenance.json)

## More in this family

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
