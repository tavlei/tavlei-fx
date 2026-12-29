# Thorn line · Line / wave | Tavlei FX

Thorn line · Line / wave · Toon · Earth · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/thorn_line/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/thorn_line

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/thorn_line/events.json)

## Toon

earth, nature

three.js

```js
fx.play('line_wave/thorn_line:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/thorn_line", from: transform, to: target, element: "earth", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.json)

时长  2 s
阶段  anticipation → travel → impact → linger → dissipation

### 素材来源

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 同类特效

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/fissure/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/wave/index.md)
- [line_wave/burning_trail · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/line_wave/burning_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
