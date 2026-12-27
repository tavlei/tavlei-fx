# Poison · Status effect | Tavlei FX

Poison · Status effect · Toon / Realistic · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/poison/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/poison

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.json)

时长  2.4 s
阶段  loop → outro → proc

## Realistic

poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.json)

时长  5 s
阶段  loop → outro → proc

### 素材来源

- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)

## 同类特效

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/plague/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
