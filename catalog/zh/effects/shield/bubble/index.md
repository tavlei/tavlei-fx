# Bubble · Shield / barrier | Tavlei FX

Bubble · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/bubble/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/bubble

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/bubble:arcane', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/bubble", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/bubble/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/bubble/toon.fx.json)

时长  3 s
阶段  intro → loop → outro → proc

## 同类特效

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/absorb/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/break/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
