# Chill · Status effect | Tavlei FX

Chill · Status effect · Toon · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/chill/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/chill

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

ice, neutral

```js
const handle = fx.loop('status/chill:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

### Asset provenance

- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)
- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)
- [textures/toon/frost_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_flake.png.provenance.json)

## More in this family

- [status/freeze · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/freeze/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
