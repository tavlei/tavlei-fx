# Confusion · Status effect | Tavlei FX

Confusion · Status effect · Toon · Arcane · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/confusion/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/confusion

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/confusion/events.json)

## Toon

arcane

three.js

```js
const handle = fx.status(target, 'status/confusion:arcane', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/confusion", seconds: 3f, element: "arcane", style: "toon");
// On teardown, call handle.Remove();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/confusion/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/confusion/toon.fx.json)

时长  2.5 s
阶段  loop → outro → proc

## 同类特效

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/charm/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/shrink/index.md)
- [status/silence · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/silence/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
