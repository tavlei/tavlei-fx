# Gun · Muzzle flash | Tavlei FX

Gun · Muzzle flash · Toon / Realistic · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/gun/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/gun

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/gun/events.json)

## Toon

physical

three.js

```js
fx.play('muzzle/gun:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/gun", from: transform, to: target, element: "physical", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/gun/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/gun/toon.fx.json)

时长  0.5 s
阶段  impact → dissipation

## Realistic

neutral, physical

three.js

```js
fx.play('muzzle/gun:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/gun", from: transform, to: target, element: "physical", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/gun/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/gun/realistic.fx.json)

时长  1.5 s
阶段  impact → dissipation

### 素材来源

- [textures/procedural/smoke_wisp.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_wisp.png.provenance.json)

## 同类特效

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/grenade_launcher/index.md)
- [muzzle/minigun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/muzzle/minigun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
