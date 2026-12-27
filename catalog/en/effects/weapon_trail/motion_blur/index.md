# Motion blur · Weapon trail / enchant | Tavlei FX

Motion blur · Weapon trail / enchant · Toon · Physical · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/motion_blur/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/motion_blur

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, physical, wind

```js
fx.play('weapon_trail/motion_blur:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/motion_blur/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/motion_blur/toon.fx.json)

Duration  0.53 s
Phases  anticipation → travel → impact → dissipation

## More in this family

- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/enchant/index.md)
- [weapon_trail/glow · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/glow/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/spark_drag · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/spark_drag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
