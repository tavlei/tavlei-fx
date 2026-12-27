# Bolt · Projectile | Tavlei FX

Bolt · Projectile · Toon / Realistic · Arcane · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bolt/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bolt

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, ice, lightning, neutral

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.json)

时长  1 s
阶段  anticipation → travel → impact → linger

## Realistic

lightning

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.json)

时长  1.5 s
阶段  anticipation → travel → impact → linger

### 素材来源

- [textures/flipbooks/k6lite/electric_arc_c_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_c_s702.png.provenance.json)

## 同类特效

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/orb/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
