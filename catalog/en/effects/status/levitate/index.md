# Levitate · Status effect | Tavlei FX

Levitate · Status effect · Toon · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/levitate/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/levitate

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

wind

```js
const handle = fx.loop('status/levitate:wind', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/levitate/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/levitate/toon.fx.json)

Duration  2 s
Phases  loop → proc

### Asset provenance

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## More in this family

- [status/haste · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/haste/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
