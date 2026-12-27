# Bow · Muzzle flash | Tavlei FX

Bow · Muzzle flash · Toon / Realistic · Physical · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/bow/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/bow

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

physical, wind

```js
fx.play('muzzle/bow:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/bow/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/bow/toon.fx.json)

时长  0.4 s
阶段  impact → dissipation

## Realistic

physical, wind

```js
fx.play('muzzle/bow:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/bow/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/bow/realistic.fx.json)

时长  1.8 s
阶段  impact → dissipation

### 素材来源

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)

## 同类特效

- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/gun/index.md)
- [muzzle/minigun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/minigun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
