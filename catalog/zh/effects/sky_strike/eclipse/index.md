# Eclipse · Sky strike / meteor | Tavlei FX

Eclipse · Sky strike / meteor · Toon · Dark · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/eclipse/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/eclipse

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/eclipse/events.json)

## Toon

dark

three.js

```js
fx.play('sky_strike/eclipse:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/eclipse", transform.position, element: "dark", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/eclipse/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/eclipse/toon.fx.json)

时长  1.51 s
阶段  anticipation → impact → hold

### 素材来源

- [textures/toon/umbra.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/umbra.png.provenance.json)
- [textures/toon/shadow.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shadow.png.provenance.json)

## 同类特效

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/airstrike/index.md)
- [sky_strike/arrow_rain · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/arrow_rain/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/sky_strike/artillery/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
