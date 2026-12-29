# Halo · Aura | Tavlei FX

Halo · Aura · Toon / Realistic · Fire · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/halo/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/halo

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/halo/events.json)

## Toon

fire, lightning

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('aura/halo:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/halo", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/halo/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/halo/toon.fx.json)

时长  2.4833333333333334 s
阶段  intro → loop → outro

## Realistic

fire, lightning

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('aura/halo:fire', target, { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/halo", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/halo/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aura/halo/realistic.fx.json)

时长  4 s
阶段  loop

### 素材来源

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## 同类特效

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/wings/index.md)
- [aura/runes · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/runes/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/flame/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
