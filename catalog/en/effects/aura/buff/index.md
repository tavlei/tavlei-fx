# Buff · Aura | Tavlei FX

Buff · Aura · Toon · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/buff/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/buff

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

arcane, dark, fire, holy, ice, lightning, nature

```js
const handle = fx.loop('aura/buff:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/buff/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/buff/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro

## More in this family

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/wings/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/flame/index.md)
- [aura/power · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/power/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
