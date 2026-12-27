# Lob · Projectile | Tavlei FX

Lob · Projectile · Toon / Realistic · Fire · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/lob/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/lob

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, poison, water

```js
fx.play('projectile/lob:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/toon.fx.json)

时长  1.25 s
阶段  anticipation → travel → impact → linger

## Realistic

fire, poison, water

```js
fx.play('projectile/lob:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lob/realistic.fx.json)

时长  1.9 s
阶段  anticipation → travel → impact → linger

## 同类特效

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
