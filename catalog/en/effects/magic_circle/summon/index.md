# Summon · Magic circle / rune | Tavlei FX

Summon · Magic circle / rune · Toon / Stylized realistic · Arcane · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/summon/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/summon

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/summon/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('magic_circle/summon:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/summon", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/toon.fx.json)

Duration  2.35 s
Phases  intro → loop → outro

## Stylized realistic

tech

three.js

```js
const handle = fx.loop('magic_circle/summon:tech', [0,1,0], { style: 'stylized_realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/summon", transform, element: "tech", style: "stylized_realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/stylized_realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/stylized_realistic.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/toon_magic_s703.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_magic_s703.png.provenance.json)

## More in this family

- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ground/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/sigil/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/vertical/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
