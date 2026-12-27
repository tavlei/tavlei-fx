# Glow · Weapon trail / enchant | Tavlei FX

Glow · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/glow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/glow

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, ice, lightning, physical

```js
fx.play('weapon_trail/glow:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/glow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/glow/toon.fx.json)

Duration  0.85 s
Phases  anticipation → travel → impact → dissipation

## More in this family

- [weapon_trail/crackle · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/crackle/index.md)
- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/enchant/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/motion_blur · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/motion_blur/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
