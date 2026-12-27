# Bolt · Projectile | Tavlei FX

Bolt · Projectile · Toon / Realistic · Arcane · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bolt/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bolt

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

arcane, ice, lightning, neutral

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.json)

Duration  1 s
Phases  anticipation → travel → impact → linger

## Realistic

lightning

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.json)

Duration  1.5 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/flipbooks/k6lite/electric_arc_c_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_c_s702.png.provenance.json)

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
