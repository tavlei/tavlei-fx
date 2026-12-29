# Lotus · Area burst at a point | Tavlei FX

Lotus · Area burst at a point · Toon · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/lotus/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/lotus

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/lotus/events.json)

## Toon

nature

three.js

```js
fx.play('aoe/lotus:nature', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/lotus", transform.position, element: "nature", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/lotus/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/lotus/toon.fx.json)

时长  1.8 s
阶段  anticipation → impact → hold

### 素材来源

- [textures/toon/lotus.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/lotus.png.provenance.json)

## 同类特效

- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/bramble/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
