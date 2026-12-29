# Speed lines · Dash / blink trail | Tavlei FX

Speed lines · Dash / blink trail · Toon · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/speed_lines/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/speed_lines

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/speed_lines/events.json)

## Toon

wind

three.js

```js
fx.play('dash/speed_lines:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/speed_lines", from: transform, to: target, element: "wind", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/speed_lines/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/speed_lines/toon.fx.json)

时长  1 s
阶段  anticipation → travel → impact → dissipation

## 同类特效

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/air_dash/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/leap/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
