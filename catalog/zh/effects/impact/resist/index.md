# Resist · Impact / hit | Tavlei FX

Resist · Impact / hit · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/resist/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/resist

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/resist/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/resist:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/resist", transform.position, element: "neutral", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.json)

时长  0.41 s
阶段  impact → dissipation

## 同类特效

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/index.md)
- [impact/critical · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/critical/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/flash/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
