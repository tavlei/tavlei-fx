# Charge · Dash / blink trail | Tavlei FX

Charge · Dash / blink trail · Toon · Fire · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/charge/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/charge

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, physical

```js
fx.play('dash/charge:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/charge/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/charge/toon.fx.json)

时长  1.1 s
阶段  anticipation → travel → impact → dissipation

## 同类特效

- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/leap/index.md)
- [dash/afterimage · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/afterimage/index.md)
- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/air_dash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
