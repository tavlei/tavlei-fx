# Torch · Environment loop | Tavlei FX

Torch · Environment loop · Toon / Realistic / Stylized realistic · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/torch/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/torch

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire

```js
const handle = fx.loop('environment_loop/torch:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/toon.fx.json)

Duration  2 s
Phases  loop

## Realistic

fire

```js
const handle = fx.loop('environment_loop/torch:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/realistic.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/fire_torch_s644.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_s644.png.provenance.json)

## Stylized realistic

fire

```js
const handle = fx.loop('environment_loop/torch:fire', [0,1,0], { style: 'stylized_realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/stylized_realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/torch/stylized_realistic.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/toon_fire_c_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_c_s702.png.provenance.json)

## More in this family

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/candle/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
