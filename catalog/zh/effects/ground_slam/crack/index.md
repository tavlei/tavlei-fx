# Crack · Ground slam / cracks | Tavlei FX

Crack · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/crack/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/crack

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/events.json)

## Toon

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.json)

时长  1.5 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/crack_sharp_lip_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s1.png.provenance.json)
- [textures/toon/crack_sharp_rim_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s1.png.provenance.json)
- [textures/toon/crack_sharp_core_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s1.png.provenance.json)
- [textures/toon/crack_sharp_lip_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s2.png.provenance.json)
- [textures/toon/crack_sharp_rim_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s2.png.provenance.json)
- [textures/toon/crack_sharp_core_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s2.png.provenance.json)
- [textures/toon/crack_sharp_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip.png.provenance.json)
- [textures/toon/crack_sharp_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim.png.provenance.json)
- [textures/toon/crack_sharp_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.json)

时长  2.6 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure_tile_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_lip.png.provenance.json)
- [textures/procedural/ground_fissure_tile_depth.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_depth.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)

## 同类特效

- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
