# Elemental form · Summon | Tavlei FX

Elemental form · Summon · Toon · Earth · Fire · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/elemental_form/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/elemental_form

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/elemental_form/events.json)

## Toon

earth, fire, water

three.js

```js
fx.play('summon/elemental_form:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/elemental_form", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/elemental_form/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/elemental_form/toon.fx.json)

时长  2 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/clone/index.md)
- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/rise/index.md)
- [summon/swarm · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/swarm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
