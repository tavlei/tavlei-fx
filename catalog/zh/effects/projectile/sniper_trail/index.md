# Sniper trail · Projectile | Tavlei FX

Sniper trail · Projectile · Toon / Realistic · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/sniper_trail/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/sniper_trail

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

physical

```js
fx.play('projectile/sniper_trail:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/sniper_trail/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/sniper_trail/toon.fx.json)

时长  1.4 s
阶段  anticipation → travel → impact → linger

## Realistic

physical

```js
fx.play('projectile/sniper_trail:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/sniper_trail/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/sniper_trail/realistic.fx.json)

时长  2.2 s
阶段  anticipation → travel → impact → linger

### 素材来源

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/arrow/index.md)
- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/grenade/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
