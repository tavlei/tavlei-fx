# Chimney smoke · Environment loop | Tavlei FX

Chimney smoke · Environment loop · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/chimney_smoke/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/chimney_smoke

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/chimney_smoke/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('environment_loop/chimney_smoke:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/chimney_smoke", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.json)

时长  5.4 s
阶段  intro → loop → outro

## 同类特效

- [environment_loop/dust_motes · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/dust_motes/index.md)
- [environment_loop/light_shafts · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/light_shafts/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
