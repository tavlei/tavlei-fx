# Steam jet · Cone / breath | Tavlei FX

Steam jet · Cone / breath · Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/steam_jet/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/steam_jet

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/steam_jet/events.json)

## Toon

water

three.js

```js
const handle = fx.loop('cone/steam_jet:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/steam_jet", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/steam_jet/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/steam_jet/toon.fx.json)

时长  3.1 s
阶段  intro → loop → outro

## 同类特效

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/breath/index.md)
- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/gust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
