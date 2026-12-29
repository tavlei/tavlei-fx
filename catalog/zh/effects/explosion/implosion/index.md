# Implosion · Explosion | Tavlei FX

Implosion · Explosion · Toon · Dark · Void · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/implosion/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/implosion

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/implosion/events.json)

## Toon

dark, void

three.js

```js
fx.play('explosion/implosion:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/implosion", transform.position, element: "dark", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/implosion/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/implosion/toon.fx.json)

时长  3 s
阶段  anticipation → impact → hold → linger → dissipation

## 同类特效

- [explosion/magic · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/magic/index.md)
- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/barrel/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
