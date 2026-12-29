# Whip · Slash / melee swing | Tavlei FX

Whip · Slash / melee swing · Toon / Realistic · Fire · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/whip/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/whip

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/whip/events.json)

## Toon

fire, physical

three.js

```js
fx.play('slash/whip:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/whip", from: transform, to: target, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/whip/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/whip/toon.fx.json)

Duration  0.9 s
Phases  anticipation → impact → dissipation

## Realistic

fire, physical

three.js

```js
fx.play('slash/whip:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("slash/whip", from: transform, to: target, element: "physical", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/whip/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/slash/whip/realistic.fx.json)

Duration  1.3 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/procedural/whip_both.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_both.png.provenance.json)
- [textures/procedural/whip_handle.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_handle.png.provenance.json)
- [textures/procedural/whip_tip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_tip.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
