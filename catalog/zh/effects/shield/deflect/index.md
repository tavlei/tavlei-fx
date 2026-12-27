# Deflect · Shield / barrier | Tavlei FX

Deflect · Shield / barrier · Toon / Realistic · Lightning · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/deflect/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/deflect

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

lightning, physical

```js
fx.play('shield/deflect:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/deflect/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/deflect/toon.fx.json)

时长  0.9 s
阶段  anticipation → impact → dissipation

## Realistic

lightning, neutral, physical

```js
fx.play('shield/deflect:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/deflect/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/deflect/realistic.fx.json)

时长  1.8 s
阶段  anticipation → impact → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## 同类特效

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/absorb/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/break/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/bubble/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
