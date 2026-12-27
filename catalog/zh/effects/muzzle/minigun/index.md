# Minigun · Muzzle flash | Tavlei FX

Minigun · Muzzle flash · Toon / Realistic · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/minigun/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/minigun

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, physical

```js
const handle = fx.loop('muzzle/minigun:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/minigun/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/minigun/toon.fx.json)

时长  0.59 s
阶段  intro → loop → outro

## Realistic

physical

```js
const handle = fx.loop('muzzle/minigun:physical', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/minigun/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/minigun/realistic.fx.json)

时长  1.1099999999999999 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## 同类特效

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/gun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
