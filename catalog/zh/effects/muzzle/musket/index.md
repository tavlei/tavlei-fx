# Musket · Muzzle flash | Tavlei FX

Musket · Muzzle flash · Toon / Realistic · Fire · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/musket/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/musket

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

fire, neutral, physical

three.js

```js
fx.play('muzzle/musket:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/musket", from: transform, to: target, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/musket/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/musket/toon.fx.json)

时长  1.5 s
阶段  impact → dissipation

## Realistic

fire, physical

three.js

```js
fx.play('muzzle/musket:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/musket", from: transform, to: target, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/musket/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/musket/realistic.fx.json)

时长  2.3 s
阶段  impact → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## 同类特效

- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/laser · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/laser/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/magic/index.md)
- [muzzle/rocket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/rocket/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
