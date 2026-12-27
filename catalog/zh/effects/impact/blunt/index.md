# Blunt · Impact / hit | Tavlei FX

Blunt · Impact / hit · Toon / Realistic · Neutral · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/blunt

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, physical

```js
fx.play('impact/blunt:physical', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/toon.fx.json)

时长  0.9 s
阶段  impact → dissipation

## Realistic

neutral, physical

```js
fx.play('impact/blunt:physical', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/realistic.fx.json)

时长  1.4 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)

## 同类特效

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/block/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
