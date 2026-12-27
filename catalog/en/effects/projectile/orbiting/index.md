# Orbiting · Projectile | Tavlei FX

Orbiting · Projectile · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orbiting/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/orbiting

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

arcane, dark, fire, holy, ice, lightning, poison, water

```js
fx.play('projectile/orbiting:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orbiting/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orbiting/toon.fx.json)

Duration  1.05 s
Phases  anticipation → travel → impact → linger

## Realistic

fire, ice, lightning, poison, water

```js
fx.play('projectile/orbiting:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orbiting/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orbiting/realistic.fx.json)

Duration  1.8 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/flipbooks/k6lite/electric_arc_s562.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_s562.png.provenance.json)

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
