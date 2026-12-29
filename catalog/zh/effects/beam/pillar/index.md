# Pillar · Beam / laser | Tavlei FX

Pillar · Beam / laser · Toon / Realistic · Fire · Holy · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/pillar/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pillar

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/events.json)

## Toon

holy, neutral

three.js

```js
fx.play('beam/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "holy", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/toon.fx.json)

时长  2 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## Realistic

fire

three.js

```js
fx.play('beam/pillar:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pillar", transform.position, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pillar/realistic.fx.json)

时长  4.4 s
阶段  anticipation → release → hold → dissipation → linger

## 同类特效

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/ray/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/drain/index.md)
- [beam/heal · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
