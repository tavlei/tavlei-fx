# Quicksand · Area burst at a point | Tavlei FX

Quicksand · Area burst at a point · Toon · Earth · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/quicksand/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/quicksand

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/quicksand/events.json)

## Toon

earth

three.js

```js
fx.play('aoe/quicksand:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/quicksand", transform.position, element: "earth", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.json)

时长  2.3 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)

## 同类特效

- [aoe/blizzard · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/blizzard/index.md)
- [aoe/acid_rain · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/acid_rain/index.md)
- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/bramble/index.md)
- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/cage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
