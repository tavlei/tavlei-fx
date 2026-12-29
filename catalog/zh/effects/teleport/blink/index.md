# Blink · Teleport in / out | Tavlei FX

Blink · Teleport in / out · Toon · Arcane · Dark · Lightning · Void · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/blink/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/blink

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/teleport/blink/events.json)

## Toon

arcane, dark, lightning, void

three.js

```js
fx.play('teleport/blink:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("teleport/blink", from: transform, to: target, element: "arcane", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/blink/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/blink/toon.fx.json)

时长  1.3 s
阶段  anticipation → release → impact → dissipation

## 同类特效

- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/recall/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
