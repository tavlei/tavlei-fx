# Lance · Projectile | Tavlei FX

Lance · Projectile · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/lance/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/lance

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, fire, holy, ice, lightning, poison, water

```js
fx.play('projectile/lance:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lance/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lance/toon.fx.json)

时长  1 s
阶段  anticipation → travel → impact → linger

## Realistic

lightning

```js
fx.play('projectile/lance:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lance/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/lance/realistic.fx.json)

时长  1.4 s
阶段  anticipation → travel → impact → linger

### 素材来源

- [textures/flipbooks/k6lite/magic_trail_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_trail_r5_s704.png.provenance.json)

## 同类特效

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
