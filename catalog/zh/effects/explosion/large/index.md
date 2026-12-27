# Large · Explosion | Tavlei FX

Large · Explosion · Stylized realistic / Realistic / Toon · Fire · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/large/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/large

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Stylized realistic

fire

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'stylized_realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/stylized_realistic.fx.json)

时长  1.5 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/wan22/toon_fire_burst_s171.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/toon_fire_burst_s171.png.provenance.json)

## Realistic

fire

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/realistic.fx.json)

时长  2.6 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Toon

fire, neutral, physical

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → hold → linger → dissipation

## 同类特效

- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/cluster/index.md)
- [explosion/delayed · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/delayed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
