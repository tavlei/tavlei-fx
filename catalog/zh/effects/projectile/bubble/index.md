# Bubble · Projectile | Tavlei FX

Bubble · Projectile · Toon · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bubble/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bubble

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bubble/events.json)

## Toon

poison, water

three.js

```js
fx.play('projectile/bubble:poison', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bubble", from: transform, to: target, element: "poison", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bubble/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bubble/toon.fx.json)

时长  1.7 s
阶段  anticipation → travel → impact → linger

## 同类特效

- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/lance/index.md)
- [projectile/lob · Projectile](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/projectile/lob/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
