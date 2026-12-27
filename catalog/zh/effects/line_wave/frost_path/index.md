# Frost path · Line / wave | Tavlei FX

Frost path · Line / wave · Toon · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/frost_path/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/frost_path

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

ice

```js
fx.play('line_wave/frost_path:ice', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/frost_path/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/frost_path/toon.fx.json)

时长  2 s
阶段  anticipation → travel → impact → linger → dissipation

### 素材来源

- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)

## 同类特效

- [line_wave/crystal_spine · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/crystal_spine/index.md)
- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/fissure/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
