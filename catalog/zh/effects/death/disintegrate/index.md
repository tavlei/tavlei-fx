# Disintegrate · Death / disintegrate | Tavlei FX

Disintegrate · Death / disintegrate · Toon / Realistic · Fire · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/disintegrate/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/disintegrate

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.json)

时长  1.6 s
阶段  impact → linger → dissipation

### 素材来源

- [textures/toon/shard_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_out.png.provenance.json)
- [textures/toon/shard_a_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_rim.png.provenance.json)
- [textures/toon/shard_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_body.png.provenance.json)
- [textures/toon/shard_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_out.png.provenance.json)
- [textures/toon/shard_b_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_rim.png.provenance.json)
- [textures/toon/shard_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_body.png.provenance.json)
- [textures/toon/shard_c_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_out.png.provenance.json)
- [textures/toon/shard_c_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_rim.png.provenance.json)
- [textures/toon/shard_c_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_body.png.provenance.json)

## Realistic

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.json)

时长  3.3 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## 同类特效

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/burn_away/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/dissolve_out/index.md)
- [death/melt · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/melt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
