# Airborne · Status effect | Tavlei FX

Airborne · Status effect · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/airborne

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/events.json)

## Toon

neutral

three.js

```js
const handle = fx.status(target, 'status/airborne:neutral', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/airborne", seconds: 3f, element: "neutral", style: "toon");
// On teardown, call handle.Remove();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/airborne/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/airborne/toon.fx.json)

时长  2 s
阶段  loop → proc

## 同类特效

- [status/empower · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/empower/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/focus/index.md)
- [status/invisible · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/invisible/index.md)
- [status/marked · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/marked/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
