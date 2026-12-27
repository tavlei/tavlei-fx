# Drip · Liquid splash | Tavlei FX

Drip · Liquid splash · Toon / Realistic · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/drip/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/drip

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.json)

Duration  1.25 s
Phases  anticipation → impact → linger → dissipation

## Realistic

poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.json)

Duration  2.97 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/water_splash_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r6_s802.png.provenance.json)

## More in this family

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/dive/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
