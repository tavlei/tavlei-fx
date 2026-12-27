# Suppressed · Muzzle flash | Tavlei FX

Suppressed · Muzzle flash · Toon / Realistic · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/suppressed/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/suppressed

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, physical

```js
fx.play('muzzle/suppressed:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/suppressed/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/suppressed/toon.fx.json)

时长  0.55 s
阶段  impact → dissipation

## Realistic

physical

```js
fx.play('muzzle/suppressed:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/suppressed/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/suppressed/realistic.fx.json)

时长  1.6 s
阶段  impact → linger → dissipation

## 同类特效

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/gun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
