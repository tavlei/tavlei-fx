# Splatter · Liquid splash | Tavlei FX

Splatter · Liquid splash · Toon / Realistic · Blood · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splatter/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splatter

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

blood, neutral, poison

```js
fx.play('splash/splatter:blood', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/toon.fx.json)

Duration  1.4 s
Phases  anticipation → impact → linger → dissipation

## Realistic

poison

```js
fx.play('splash/splatter:poison', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/realistic.fx.json)

Duration  2.6 s
Phases  anticipation → impact → linger → dissipation

## More in this family

- [splash/splash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/splash/index.md)
- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
