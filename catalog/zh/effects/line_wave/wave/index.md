# Wave · Line / wave | Tavlei FX

Wave · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wave/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wave

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

earth, fire, ice, lightning, water, wind

```js
fx.play('line_wave/wave:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wave/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wave/toon.fx.json)

时长  1.9 s
阶段  anticipation → travel → impact → linger → dissipation

## 同类特效

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/geysers/index.md)
- [line_wave/tidal · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/tidal/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
