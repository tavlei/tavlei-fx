# Recall · Teleport in / out | Tavlei FX

Recall · Teleport in / out · Toon · Neutral · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/recall/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/recall

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/teleport/recall/events.json)

## Toon

neutral, water

three.js

```js
fx.play('teleport/recall:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("teleport/recall", from: transform, to: target, element: "water", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/recall/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/teleport/recall/toon.fx.json)

时长  1.2 s
阶段  anticipation → release → impact → dissipation

## 同类特效

- [teleport/blink · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/blink/index.md)
- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/out/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
