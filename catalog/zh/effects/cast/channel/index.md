# Channel · Cast / charge-up | Tavlei FX

Channel · Cast / charge-up · Toon / Stylized realistic · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Tech · Water · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/channel/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/channel

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

three.js

```js
const handle = fx.loop('cast/channel:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/channel", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/channel/toon.fx.json)

时长  2.45 s
阶段  intro → loop → outro

## Stylized realistic

tech

three.js

```js
const handle = fx.loop('cast/channel:tech', [0,1,0], { style: 'stylized_realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/channel", transform, element: "tech", style: "stylized_realistic");
// On teardown, call handle.Stop();
```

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
