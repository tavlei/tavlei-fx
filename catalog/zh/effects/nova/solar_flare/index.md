# Solar flare · Nova / shockwave ring | Tavlei FX

Solar flare · Nova / shockwave ring · Toon · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/solar_flare/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/solar_flare

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/solar_flare/events.json)

## Toon

fire

three.js

```js
fx.play('nova/solar_flare:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/solar_flare", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/solar_flare/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/solar_flare/toon.fx.json)

时长  1.22 s
阶段  anticipation → impact → hold

### 素材来源

- [textures/toon/corona.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/corona.png.provenance.json)

## 同类特效

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
