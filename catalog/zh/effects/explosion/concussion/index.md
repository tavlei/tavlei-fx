# Concussion · Explosion | Tavlei FX

Concussion · Explosion · Toon · Neutral · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/concussion/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/concussion

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, wind

```js
fx.play('explosion/concussion:wind', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/concussion/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/concussion/toon.fx.json)

时长  1.7 s
阶段  anticipation → impact → hold → linger → dissipation

## 同类特效

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
