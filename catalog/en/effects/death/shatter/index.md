# Shatter · Death / disintegrate | Tavlei FX

Shatter · Death / disintegrate · Toon · Crystal · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/shatter/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/shatter

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/shatter/events.json)

## Toon

crystal, ice

three.js

```js
fx.play('death/shatter:ice', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/shatter", transform.position, element: "ice", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/shatter/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/shatter/toon.fx.json)

Duration  1.1 s
Phases  anticipation → impact → dissipation

## More in this family

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/burn_away/index.md)
- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/crumble/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
