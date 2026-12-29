# Vertical · Portal | Tavlei FX

Vertical · Portal · Toon / Realistic · Arcane · Dark · Holy · Tech · Void · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/vertical

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/events.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/vertical:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.json)

Duration  2.8 s
Phases  intro → loop → outro

## Realistic

tech

three.js

```js
const handle = fx.loop('portal/vertical:tech', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "tech", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.json)

Duration  5.6 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/portal_swirl_s621.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_s621.png.provenance.json)

## More in this family

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
