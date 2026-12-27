# Spores · Weather | Tavlei FX

Spores · Weather · Toon · Nature · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/spores/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/spores

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

nature, neutral, poison

```js
const handle = fx.loop('weather/spores:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.json)

时长  5.2 s
阶段  intro → loop → outro

### 素材来源

- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)
- [textures/toon/orb_halo.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb_halo.png.provenance.json)

## 同类特效

- [weather/leaves · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/leaves/index.md)
- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/petals/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
