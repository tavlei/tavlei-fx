# Potion · Heal | Tavlei FX

Potion · Heal · Toon · Nature · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/potion/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/potion

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/potion/events.json)

## Toon

nature, water

three.js

```js
fx.play('heal/potion:nature', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/potion", transform.position, element: "nature", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/potion/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/potion/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/burst/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
