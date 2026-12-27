# Runes · Aura | Tavlei FX

Runes · Aura · Toon / Realistic · Fire · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/runes/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/runes

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, ice

```js
const handle = fx.loop('aura/runes:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/toon.fx.json)

时长  2.8833333333333333 s
阶段  intro → loop → outro

### 素材来源

- [textures/toon/rune_orbit_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_out.png.provenance.json)
- [textures/toon/rune_orbit_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_body.png.provenance.json)
- [textures/toon/rune_orbit_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_orbit_core.png.provenance.json)

## Realistic

fire, ice

```js
const handle = fx.loop('aura/runes:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/runes/realistic.fx.json)

时长  4.8 s
阶段  loop

### 素材来源

- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/toon/rune_thurs_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_core.png.provenance.json)

## 同类特效

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/wings/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
