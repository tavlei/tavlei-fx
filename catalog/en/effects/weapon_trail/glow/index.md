# Glow · Weapon trail / enchant | Tavlei FX

Glow · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/glow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/glow

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/glow/events.json)

## Toon

fire, ice, lightning, physical

three.js

```js
fx.play('weapon_trail/glow:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("weapon_trail/glow", from: transform, to: target, element: "lightning", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/glow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/glow/toon.fx.json)

Duration  0.85 s
Phases  anticipation → travel → impact → dissipation

## More in this family

- [weapon_trail/crackle · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/crackle/index.md)
- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/enchant/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/motion_blur · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/motion_blur/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
