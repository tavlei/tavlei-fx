# Ring · Level up | Tavlei FX

Ring · Level up · Toon / Realistic · Arcane · Holy · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/level_up/ring/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/ring

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, holy

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/toon.fx.json)

时长  2 s
阶段  anticipation → impact → linger

## Realistic

holy

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/realistic.fx.json)

时长  2.2 s
阶段  anticipation → impact → linger

### 素材来源

- [textures/flipbooks/k6lite/ring_ellipse_r5_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ellipse_r5_s701.png.provenance.json)

## 同类特效

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/level_up/pillar/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
