# Heal · Chain / bounce | Tavlei FX

Heal · Chain / bounce · Toon · Nature · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/chain/heal/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/heal

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

nature, water

```js
fx.play('chain/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/heal/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/heal/toon.fx.json)

时长  1.2 s
阶段  anticipation → travel → impact → linger

### 素材来源

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 同类特效

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/chain/bounce/index.md)
- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/chain/lightning/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/chain/link/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
