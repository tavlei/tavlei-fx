# Meteor · Sky strike / meteor | Tavlei FX

Meteor · Sky strike / meteor · Toon / Realistic · Fire · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/meteor/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/meteor

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, ice

```js
fx.play('sky_strike/meteor:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/toon.fx.json)

时长  2.8 s
阶段  telegraph → travel → impact → linger → dissipation

## Realistic

fire, ice

```js
fx.play('sky_strike/meteor:fire', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/sky_strike/meteor/realistic.fx.json)

时长  4.3 s
阶段  telegraph → travel → impact → linger → dissipation

### 素材来源

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## 同类特效

- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/artillery/index.md)
- [sky_strike/barrage · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/barrage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
