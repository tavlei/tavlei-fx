# Magic · Explosion | Tavlei FX

Magic · Explosion · Toon / Stylized realistic · Arcane · Dark · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/magic/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/magic

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, neutral

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/toon.fx.json)

时长  1.4 s
阶段  anticipation → impact → hold → linger → dissipation

## Stylized realistic

arcane

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'stylized_realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/stylized_realistic.fx.json)

时长  1.8 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/wan22/arcane_burst_s141.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/arcane_burst_s141.png.provenance.json)

## 同类特效

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
