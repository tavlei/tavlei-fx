# Fire whirl · Vortex / tornado | Tavlei FX

Fire whirl · Vortex / tornado · Toon · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/fire_whirl/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/fire_whirl

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('vortex/fire_whirl:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/fire_whirl", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.json)

时长  1.72 s
阶段  intro → loop → outro

### 素材来源

- [textures/toon/braid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/braid.png.provenance.json)

## 同类特效

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/tornado/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlpool/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
