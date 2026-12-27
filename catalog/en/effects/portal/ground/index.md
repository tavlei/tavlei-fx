# Ground · Portal | Tavlei FX

Ground · Portal · Realistic / Toon · Arcane · Dark · Holy · Tech · Void · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/ground/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/ground

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Realistic

arcane

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/realistic.fx.json)

Duration  5.6 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/portal_swirl_violet_s633.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_violet_s633.png.provenance.json)

## Toon

arcane, dark, holy, tech, void

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/toon.fx.json)

Duration  3.5 s
Phases  intro → loop → outro

## More in this family

- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
