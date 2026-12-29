# Summon · Magic circle / rune | Tavlei FX

Summon · Magic circle / rune · Toon / Stylized realistic · Arcane · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/summon/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/summon

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/summon/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('magic_circle/summon:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/summon", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/toon.fx.json)

时长  2.35 s
阶段  intro → loop → outro

## Stylized realistic

tech

three.js

```js
const handle = fx.loop('magic_circle/summon:tech', [0,1,0], { style: 'stylized_realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("magic_circle/summon", transform, element: "tech", style: "stylized_realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/summon/stylized_realistic.fx.json)

时长  5.4 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/toon_magic_s703.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_magic_s703.png.provenance.json)

## 同类特效

- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/ground/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/sigil/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/vertical/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
