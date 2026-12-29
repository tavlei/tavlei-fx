# Legendary · Loot beam (rarity) | Tavlei FX

Legendary · Loot beam (rarity) · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/legendary/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  loot_beam/legendary

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/legendary/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('loot_beam/legendary:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("loot_beam/legendary", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.json)

Duration  2.8 s
Phases  intro → loop → outro

## More in this family

- [loot_beam/common · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/common/index.md)
- [loot_beam/epic · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/epic/index.md)
- [loot_beam/rare · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/rare/index.md)
- [loot_beam/uncommon · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/uncommon/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
