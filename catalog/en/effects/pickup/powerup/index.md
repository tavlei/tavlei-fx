# Powerup · Pickup / collectible | Tavlei FX

Powerup · Pickup / collectible · Toon · Lightning · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/powerup/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/powerup

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

lightning, neutral

```js
const handle = fx.loop('pickup/powerup:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/powerup/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/powerup/toon.fx.json)

Duration  2.4 s
Phases  loop → proc

## More in this family

- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
