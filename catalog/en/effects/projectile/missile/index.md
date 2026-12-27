# Missile · Projectile | Tavlei FX

Missile · Projectile · Toon / Realistic · Fire · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/missile/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/missile

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, physical

```js
fx.play('projectile/missile:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/toon.fx.json)

Duration  1.25 s
Phases  anticipation → travel → impact → linger

## Realistic

fire, physical

```js
fx.play('projectile/missile:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/realistic.fx.json)

Duration  2.8 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
