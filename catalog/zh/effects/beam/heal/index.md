# Heal · Beam / laser | Tavlei FX

Heal · Beam / laser · Toon · Nature · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/heal/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/heal

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/events.json)

## Toon

nature, water

three.js

```js
fx.play('beam/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/heal", from: transform, to: target, element: "nature", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.json)

时长  3.28 s
阶段  anticipation → release → impact → hold → linger → dissipation

### 素材来源

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 同类特效

- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/drain/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/laser/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
