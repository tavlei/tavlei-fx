# Hover · Movement polish | Tavlei FX

Hover · Movement polish · Toon · Lightning · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/hover/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/hover

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/hover/events.json)

## Toon

lightning, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('movement/hover:lightning', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("movement/hover", transform, element: "lightning", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/hover/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/hover/toon.fx.json)

时长  2.7 s
阶段  intro → loop → outro

## 同类特效

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/double_jump/index.md)
- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/footstep/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/glide/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/jump/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
