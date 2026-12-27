# Steam · Smoke / dust cloud | Tavlei FX

Steam · Smoke / dust cloud · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/smoke_cloud/steam/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/steam

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

water

```js
fx.play('smoke_cloud/steam:water', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/steam/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/steam/toon.fx.json)

时长  2.1 s
阶段  impact → linger → dissipation

## Realistic

water

```js
fx.play('smoke_cloud/steam:water', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/steam/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/steam/realistic.fx.json)

时长  3.2 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)

## 同类特效

- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/smoke_cloud/dust_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
