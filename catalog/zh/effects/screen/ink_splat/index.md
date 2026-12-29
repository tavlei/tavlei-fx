# Ink splat · Screen effect | Tavlei FX

Ink splat · Screen effect · Toon · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/ink_splat/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/ink_splat

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/ink_splat/events.json)

## Toon

poison, water

three.js

```js
fx.play('screen/ink_splat:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/ink_splat", transform.position, element: "poison", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/ink_splat/toon.fx.json)

时长  1.5 s
阶段  anticipation → impact → dissipation

## 同类特效

- [screen/poison_haze · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/poison_haze/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
