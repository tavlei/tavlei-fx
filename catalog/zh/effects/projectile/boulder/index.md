# Boulder · Projectile | Tavlei FX

Boulder · Projectile · Toon · Earth · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/boulder/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/boulder

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

earth

```js
fx.play('projectile/boulder:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boulder/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/boulder/toon.fx.json)

时长  1.35 s
阶段  anticipation → travel → impact → linger

### 素材来源

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/arrow/index.md)
- [projectile/bolt · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bolt/index.md)
- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/boomerang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
