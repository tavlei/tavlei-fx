# Speed lines · Dash / blink trail | Tavlei FX

Speed lines · Dash / blink trail · Toon · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/speed_lines/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/speed_lines

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

wind

```js
fx.play('dash/speed_lines:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.json)

时长  1 s
阶段  anticipation → travel → impact → dissipation

## 同类特效

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/air_dash/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/leap/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
