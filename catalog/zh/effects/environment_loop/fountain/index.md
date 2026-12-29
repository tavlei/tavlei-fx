# Fountain · Environment loop | Tavlei FX

Fountain · Environment loop · Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/fountain/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/fountain

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/fountain/events.json)

## Toon

water

three.js

```js
const handle = fx.loop('environment_loop/fountain:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/fountain", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/fountain/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/fountain/toon.fx.json)

时长  4.1 s
阶段  intro → loop → outro

### 素材来源

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)

## 同类特效

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/cauldron/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/geyser/index.md)
- [environment_loop/steam_vent · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/steam_vent/index.md)
- [environment_loop/waterfall · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/waterfall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
