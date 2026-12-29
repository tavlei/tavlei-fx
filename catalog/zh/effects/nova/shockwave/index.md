# Shockwave · Nova / shockwave ring | Tavlei FX

Shockwave · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/shockwave/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/shockwave

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning

three.js

```js
fx.play('nova/shockwave:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.json)

时长  1.3 s
阶段  anticipation → impact → hold → dissipation

## Realistic

lightning

three.js

```js
fx.play('nova/shockwave:lightning', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "lightning", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.json)

时长  1.4 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/flipbooks/k6lite/electric_arc_a_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s704.png.provenance.json)

## 同类特效

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/ring/index.md)
- [nova/solar_flare · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/solar_flare/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
