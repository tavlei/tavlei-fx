# Spit · Projectile | Tavlei FX

Spit · Projectile · Toon · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/spit/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/spit

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

poison, water

```js
fx.play('projectile/spit:poison', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/spit/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/spit/toon.fx.json)

Duration  1.2 s
Phases  anticipation → travel → impact → linger

## More in this family

- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/bubble · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bubble/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
