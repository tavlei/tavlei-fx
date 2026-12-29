# Soul · Death / disintegrate | Tavlei FX

Soul · Death / disintegrate · Toon · Dark · Holy · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/soul/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/soul

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/soul/events.json)

## Toon

dark, holy

three.js

```js
fx.play('death/soul:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/soul", transform.position, element: "dark", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/soul/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/soul/toon.fx.json)

时长  1.55 s
阶段  anticipation → impact → linger → dissipation

## 同类特效

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/burn_away/index.md)
- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/crumble/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/disintegrate/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
