# Armored · Impact / hit | Tavlei FX

Armored · Impact / hit · Toon / Realistic · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/armored/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/armored

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/armored/events.json)

## Toon

physical

three.js

```js
fx.play('impact/armored:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/armored", transform.position, element: "physical", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/armored/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/armored/toon.fx.json)

时长  0.4 s
阶段  impact → dissipation

### 素材来源

- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)
- [textures/toon/metal_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/metal_chip.png.provenance.json)

## Realistic

physical

three.js

```js
fx.play('impact/armored:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/armored", transform.position, element: "physical", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/armored/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/armored/realistic.fx.json)

时长  2.2 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/block/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
