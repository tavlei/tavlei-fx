# Drop pod · Spawn / appear | Tavlei FX

Drop pod · Spawn / appear · Toon / Realistic · Fire · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/drop_pod/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/drop_pod

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/drop_pod/events.json)

## Toon

fire, tech

three.js

```js
fx.play('spawn/drop_pod:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/drop_pod", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/toon.fx.json)

时长  1.2 s
阶段  anticipation → impact → dissipation

## Realistic

fire

three.js

```js
fx.play('spawn/drop_pod:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/drop_pod", transform.position, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/realistic.fx.json)

时长  3.3 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/procedural/zone_mine_casing.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_casing.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/beam_in/index.md)
- [spawn/dig_out · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/dig_out/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/dissolve_in/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
