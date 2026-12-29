# Foam crash · Liquid splash | Tavlei FX

Foam crash · Liquid splash · Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/foam_crash

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/events.json)

## Toon

water

three.js

```js
fx.play('splash/foam_crash:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/foam_crash", transform.position, element: "water", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/foam_crash/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/foam_crash/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → linger → dissipation

## 同类特效

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
