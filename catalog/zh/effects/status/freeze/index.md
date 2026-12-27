# Freeze · Status effect | Tavlei FX

Freeze · Status effect · Toon / Realistic · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/freeze/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/freeze

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.json)

时长  2.4 s
阶段  loop → outro → proc

## Realistic

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.json)

时长  5 s
阶段  proc → loop → outro

### 素材来源

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/procedural/freeze_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/freeze_chip.png.provenance.json)

## 同类特效

- [status/chill · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/chill/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
