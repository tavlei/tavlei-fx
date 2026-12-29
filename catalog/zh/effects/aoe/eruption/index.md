# Eruption · Area burst at a point | Tavlei FX

Eruption · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/eruption/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/eruption

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/eruption/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/eruption:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/eruption", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/eruption/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/eruption/toon.fx.json)

时长  2.1 s
阶段  anticipation → impact → hold → linger → dissipation

## Realistic

ice

three.js

```js
fx.play('aoe/eruption:ice', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/eruption", transform.position, element: "ice", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/eruption/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/eruption/realistic.fx.json)

时长  1.6 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/ice_shatter_s51.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ice_shatter_s51.png.provenance.json)

## 同类特效

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/circle/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/firestorm/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
