# Sonic · Nova / shockwave ring | Tavlei FX

Sonic · Nova / shockwave ring · Toon · Neutral · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/sonic/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/sonic

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/sonic/events.json)

## Toon

neutral, wind

three.js

```js
fx.play('nova/sonic:wind', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/sonic", transform.position, element: "wind", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/sonic/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/sonic/toon.fx.json)

时长  1.3 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/flashbang/index.md)
- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/ring/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/shard/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
