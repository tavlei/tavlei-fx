# Burn · Status effect | Tavlei FX

Burn · Status effect · Toon / Realistic / Stylized realistic · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/burn/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/burn

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire

```js
const handle = fx.loop('status/burn:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/toon.fx.json)

时长  2.4 s
阶段  loop → outro → proc

## Realistic

fire

```js
const handle = fx.loop('status/burn:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/realistic.fx.json)

时长  5 s
阶段  loop → outro → proc

### 素材来源

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Stylized realistic

fire

```js
const handle = fx.loop('status/burn:fire', [0,1,0], { style: 'stylized_realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/burn/stylized_realistic.fx.json)

时长  5 s
阶段  loop → outro → proc

### 素材来源

- [textures/flipbooks/k6lite/toon_fire_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_a_s702.png.provenance.json)

## 同类特效

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/berserk/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/dissolve/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/madness/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
