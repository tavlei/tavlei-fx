# Ammo · Pickup / collectible | Tavlei FX

Ammo · Pickup / collectible · Toon · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/ammo

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

physical

```js
const handle = fx.loop('pickup/ammo:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/ammo/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/ammo/toon.fx.json)

Duration  2.4 s
Phases  loop → proc

## More in this family

- [pickup/crate_break · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/crate_break/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
