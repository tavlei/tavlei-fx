# Enchant · Weapon trail / enchant | Tavlei FX

Enchant · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weapon_trail/enchant/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/enchant

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, ice, lightning, physical

```js
fx.play('weapon_trail/enchant:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/enchant/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/enchant/toon.fx.json)

时长  0.85 s
阶段  anticipation → travel → impact → dissipation

## 同类特效

- [weapon_trail/glow · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weapon_trail/glow/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/smoke_trail · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weapon_trail/smoke_trail/index.md)
- [weapon_trail/spark_drag · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weapon_trail/spark_drag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
