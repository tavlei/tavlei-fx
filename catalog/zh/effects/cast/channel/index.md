# Channel · Cast / charge-up | Tavlei FX

Channel · Cast / charge-up · Toon / Stylized realistic · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Tech · Water · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/channel/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/channel

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

```js
const handle = fx.loop('cast/channel:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/toon.fx.json)

时长  2.45 s
阶段  intro → loop → outro

## Stylized realistic

tech

```js
const handle = fx.loop('cast/channel:tech', [0,1,0], { style: 'stylized_realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/stylized_realistic.fx.json)

时长  5.2 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/toon_magic_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_magic_s702.png.provenance.json)

## 同类特效

- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/hand_flash/index.md)
- [cast/precast · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/precast/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/ground_gather/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
