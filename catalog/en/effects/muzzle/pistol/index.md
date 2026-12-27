# Pistol · Muzzle flash | Tavlei FX

Pistol · Muzzle flash · Toon / Realistic · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/pistol/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/pistol

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, physical

```js
fx.play('muzzle/pistol:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/pistol/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/pistol/toon.fx.json)

Duration  0.4 s
Phases  impact → dissipation

## Realistic

physical

```js
fx.play('muzzle/pistol:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/pistol/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/muzzle/pistol/realistic.fx.json)

Duration  1.2 s
Phases  impact → dissipation

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## More in this family

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/gun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
