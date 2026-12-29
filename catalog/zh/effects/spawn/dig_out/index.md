# Dig out · Spawn / appear | Tavlei FX

Dig out · Spawn / appear · Toon · Earth · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/dig_out/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/dig_out

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/dig_out/events.json)

## Toon

earth

three.js

```js
fx.play('spawn/dig_out:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/dig_out", transform.position, element: "earth", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dig_out/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dig_out/toon.fx.json)

时长  1.3 s
阶段  anticipation → impact → dissipation

### 素材来源

- [textures/toon/crack_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_lip.png.provenance.json)
- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## 同类特效

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/beam_in/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/dissolve_in/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/drop_pod/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
