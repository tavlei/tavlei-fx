# Precast · Cast / charge-up | Tavlei FX

Precast · Cast / charge-up · Toon · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Water · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/precast/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/precast

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/precast/events.json)

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/precast:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/precast", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/precast/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/precast/toon.fx.json)

时长  2.6000000000000005 s
阶段  intro → loop → outro

## 同类特效

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/charge/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/hand_flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
