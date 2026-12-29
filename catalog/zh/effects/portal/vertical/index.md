# Vertical · Portal | Tavlei FX

Vertical · Portal · Toon / Realistic · Arcane · Dark · Holy · Tech · Void · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/vertical/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/vertical

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/events.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/vertical:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/toon.fx.json)

时长  2.8 s
阶段  intro → loop → outro

## Realistic

tech

three.js

```js
const handle = fx.loop('portal/vertical:tech', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/vertical", transform, element: "tech", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/vertical/realistic.fx.json)

时长  5.6 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/portal_swirl_s621.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/portal_swirl_s621.png.provenance.json)

## 同类特效

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/rift/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
