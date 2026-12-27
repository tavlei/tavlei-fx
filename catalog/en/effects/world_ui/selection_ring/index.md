# Selection ring · In-world UI | Tavlei FX

Selection ring · In-world UI · Toon · Holy · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/selection_ring/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/selection_ring

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

holy, neutral

```js
const handle = fx.loop('world_ui/selection_ring:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/selection_ring/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/selection_ring/toon.fx.json)

Duration  1.6 s
Phases  loop

## More in this family

- [world_ui/highlight · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/highlight/index.md)
- [world_ui/ping · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/ping/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/quest_marker/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
