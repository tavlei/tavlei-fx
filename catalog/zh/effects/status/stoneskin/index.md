# Stoneskin · Status effect | Tavlei FX

Stoneskin · Status effect · Toon · Earth · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/stoneskin/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/stoneskin

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

earth

```js
const handle = fx.loop('status/stoneskin:earth', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/stoneskin/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/stoneskin/toon.fx.json)

时长  2.8000000000000003 s
阶段  loop → outro → proc

## 同类特效

- [status/petrify · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/petrify/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
