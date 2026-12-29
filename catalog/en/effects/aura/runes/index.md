# Runes · Aura | Tavlei FX

Runes · Aura · Toon / Realistic · Fire · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/runes/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/runes

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/runes/events.json)

## Toon

fire, ice

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('aura/runes:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/runes", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/runes/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/runes/toon.fx.json)

Duration  2.8833333333333333 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/rune_orbit_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_out.png.provenance.json)
- [textures/toon/rune_orbit_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_body.png.provenance.json)
- [textures/toon/rune_orbit_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_core.png.provenance.json)

## Realistic

fire, ice

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('aura/runes:fire', target, { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/runes", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/runes/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/runes/realistic.fx.json)

Duration  4.8 s
Phases  loop

### Asset provenance

- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/toon/rune_thurs_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_core.png.provenance.json)

## More in this family

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/wings/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
