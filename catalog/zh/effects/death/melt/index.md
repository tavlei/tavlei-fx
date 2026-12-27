# Melt · Death / disintegrate | Tavlei FX

Melt · Death / disintegrate · Toon / Realistic · Fire · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/melt/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/melt

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, poison

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/melt/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/melt/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → linger → dissipation

## Realistic

fire, poison

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/melt/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/melt/realistic.fx.json)

时长  3.6 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/zone_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_bubble.png.provenance.json)

## 同类特效

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/burn_away/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/disintegrate/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/dissolve_out/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
