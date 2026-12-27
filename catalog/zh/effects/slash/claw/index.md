# Claw · Slash / melee swing | Tavlei FX

Claw · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/claw/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/claw

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

dark, fire, holy, ice, lightning, neutral, physical

```js
fx.play('slash/claw:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/claw/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/claw/toon.fx.json)

时长  0.9 s
阶段  anticipation → impact → dissipation

## Realistic

physical

```js
fx.play('slash/claw:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/claw/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/claw/realistic.fx.json)

时长  0.9 s
阶段  anticipation → impact → dissipation

## 同类特效

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/chop/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
