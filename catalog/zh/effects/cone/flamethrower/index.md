# Flamethrower · Cone / breath | Tavlei FX

Flamethrower · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/flamethrower/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/flamethrower

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/flamethrower/events.json)

## Toon

fire, ice, poison, water, wind

three.js

```js
const handle = fx.loop('cone/flamethrower:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/flamethrower", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/flamethrower/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/flamethrower/toon.fx.json)

时长  2.75 s
阶段  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

three.js

```js
const handle = fx.loop('cone/flamethrower:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cone/flamethrower", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/flamethrower/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cone/flamethrower/realistic.fx.json)

时长  3.3 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/flipbooks/k6lite/flame_stream_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/flame_stream_r6_s801.png.provenance.json)

## 同类特效

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/breath/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
