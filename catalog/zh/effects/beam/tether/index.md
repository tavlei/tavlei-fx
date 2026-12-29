# Tether · Beam / laser | Tavlei FX

Tether · Beam / laser · Toon / Realistic · Arcane · Dark · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/tether/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/tether

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/tether/events.json)

## Toon

arcane, dark, nature

three.js

```js
fx.play('beam/tether:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "arcane", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.json)

时长  2.3 s
阶段  anticipation → release → impact → hold → dissipation

## Realistic

nature

three.js

```js
fx.play('beam/tether:nature', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "nature", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.json)

时长  3.2 s
阶段  anticipation → release → impact → hold → dissipation → linger

### 素材来源

- [textures/procedural/tether_leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/tether_leaf.png.provenance.json)

## 同类特效

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/ray/index.md)
- [beam/spiral · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/spiral/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
