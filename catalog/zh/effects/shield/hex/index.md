# Hex · Shield / barrier | Tavlei FX

Hex · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/hex/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/hex

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/hex:tech', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/hex", transform, element: "tech", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.json)

时长  3 s
阶段  intro → loop → outro → proc

## 同类特效

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/bubble/index.md)
- [shield/hit_ripple · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/hit_ripple/index.md)
- [shield/recharge · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/recharge/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
