# Ground · Portal | Tavlei FX

Ground · Portal · Realistic / Toon · Arcane · Dark · Holy · Tech · Void · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/ground/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/ground

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Realistic

arcane

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/realistic.fx.json)

时长  5.6 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/portal_swirl_violet_s633.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_violet_s633.png.provenance.json)

## Toon

arcane, dark, holy, tech, void

```js
const handle = fx.loop('portal/ground:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/portal/ground/toon.fx.json)

时长  3.5 s
阶段  intro → loop → outro

## 同类特效

- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
