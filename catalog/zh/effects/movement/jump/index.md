# Jump · Movement polish | Tavlei FX

Jump · Movement polish · Toon · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/jump/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/jump

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/jump/events.json)

## Toon

wind

three.js

```js
fx.play('movement/jump:wind', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/jump", transform.position, element: "wind", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/jump/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/jump/toon.fx.json)

时长  0.9 s
阶段  anticipation → release → dissipation

## 同类特效

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/glide/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/hover/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
