# Whirl · Cast / charge-up | Tavlei FX

Whirl · Cast / charge-up · Toon · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/whirl/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/whirl

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

water, wind

```js
const handle = fx.loop('cast/whirl:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/whirl/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/whirl/toon.fx.json)

Duration  2.29 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/whirl_wide_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_down.png.provenance.json)
- [textures/procedural/whirl_thin_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_down.png.provenance.json)

## More in this family

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
