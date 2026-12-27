# Drip · Liquid splash | Tavlei FX

Drip · Liquid splash · Toon / Realistic · Poison · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/drip/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/drip

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral, poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.json)

Длительность  1.25 s
Фазы  anticipation → impact → linger → dissipation

## Realistic

poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'realistic' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.json)

Длительность  2.97 s
Фазы  anticipation → impact → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/water_splash_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r6_s802.png.provenance.json)

## Похожие эффекты

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/dive/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
