# Mana orb · Pickup / collectible | Tavlei FX

Mana orb · Pickup / collectible · Toon · Arcane · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/mana_orb/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/mana_orb

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

arcane, water

```js
const handle = fx.loop('pickup/mana_orb:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/mana_orb/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/mana_orb/toon.fx.json)

Duration  2 s
Phases  loop → proc

## More in this family

- [pickup/gem · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/gem/index.md)
- [pickup/xp_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/xp_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
