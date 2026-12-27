# Aurora · Weather | Tavlei FX

Aurora · Weather · Toon · Arcane · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/aurora/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/aurora

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, ice

```js
const handle = fx.loop('weather/aurora:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/aurora/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/aurora/toon.fx.json)

时长  6 s
阶段  loop

### 素材来源

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## 同类特效

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/ash/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/haze/index.md)
- [weather/heat_haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/heat_haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
