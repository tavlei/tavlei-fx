# Scythe · Slash / melee swing | Tavlei FX

Scythe · Slash / melee swing · Toon / Realistic · Dark · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/scythe/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/scythe

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

dark, physical

```js
fx.play('slash/scythe:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/toon.fx.json)

时长  0.9 s
阶段  anticipation → impact → dissipation

## Realistic

physical

```js
fx.play('slash/scythe:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/scythe/realistic.fx.json)

时长  1.5 s
阶段  anticipation → impact → dissipation

### 素材来源

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
