# Bite · Impact / hit | Tavlei FX

Bite · Impact / hit · Toon / Realistic · Physical · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/bite/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/bite

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/bite/events.json)

## Toon

physical, poison

three.js

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/bite", transform.position, element: "physical", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/toon.fx.json)

时长  0.44 s
阶段  impact → dissipation

### 素材来源

- [textures/toon/bite_drop.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_drop.png.provenance.json)
- [textures/toon/bite_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_burst.png.provenance.json)
- [textures/toon/bite_jaw.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bite_jaw.png.provenance.json)

## Realistic

physical, poison

three.js

```js
fx.play('impact/bite:physical', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/bite", transform.position, element: "physical", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/bite/realistic.fx.json)

时长  2 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## 同类特效

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/backstab/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/block/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
