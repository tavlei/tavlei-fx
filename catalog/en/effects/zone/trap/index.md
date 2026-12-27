# Trap · Zone / ground hazard | Tavlei FX

Trap · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/trap/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/trap

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

dark, fire, holy, ice, nature, poison, water

```js
const handle = fx.loop('zone/trap:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/toon.fx.json)

Duration  2.3000000000000003 s
Phases  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('zone/trap:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/realistic.fx.json)

Duration  5.5 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/magic_rune_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_rune_a_s701.png.provenance.json)

## More in this family

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/surface/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
