# Root · Status effect | Tavlei FX

Root · Status effect · Toon · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/root/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/root

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/root/events.json)

## Toon

nature

three.js

```js
const handle = fx.status(target, 'status/root:nature', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/root", seconds: 3f, element: "nature", style: "toon");
// On teardown, call handle.Remove();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/root/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/root/toon.fx.json)

时长  3.2 s
阶段  intro → loop → outro → proc

## 同类特效

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/regen/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
