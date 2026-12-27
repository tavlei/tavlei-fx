# Quake · Ground slam / cracks | Tavlei FX

Quake · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/quake/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/quake

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.json)

时长  1.3 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.json)

时长  3.6 s
阶段  anticipation → impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure.png.provenance.json)
- [textures/procedural/ground_fissure_seam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_seam.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)

## 同类特效

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/crack/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
