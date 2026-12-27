# Rocket · Muzzle flash | Tavlei FX

Rocket · Muzzle flash · Toon / Realistic · Fire · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/rocket/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/rocket

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, neutral, physical

```js
fx.play('muzzle/rocket:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/rocket/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/rocket/toon.fx.json)

时长  0.9 s
阶段  impact → dissipation

## Realistic

fire, physical

```js
fx.play('muzzle/rocket:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/rocket/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/rocket/realistic.fx.json)

时长  2 s
阶段  impact → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## 同类特效

- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/laser · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/laser/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/magic/index.md)
- [muzzle/musket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/musket/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
