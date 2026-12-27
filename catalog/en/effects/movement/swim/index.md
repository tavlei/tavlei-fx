# Swim · Movement polish | Tavlei FX

Swim · Movement polish · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/swim/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/swim

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.json)

Duration  1 s
Phases  anticipation → impact → dissipation

## Realistic

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.json)

Duration  1.4 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/water_splash_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r5_s702.png.provenance.json)

## More in this family

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/footstep/index.md)
- [movement/wading · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/wading/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
