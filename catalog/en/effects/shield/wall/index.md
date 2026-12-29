# Wall · Shield / barrier | Tavlei FX

Wall · Shield / barrier · Toon · Arcane · Fire · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/wall/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/wall

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/wall/events.json)

## Toon

arcane, fire, ice

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/wall:arcane', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/wall", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/wall/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/wall/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro → proc

### Asset provenance

- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## More in this family

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/absorb/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/break/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
