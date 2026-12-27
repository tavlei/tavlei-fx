# Storm · Weather | Tavlei FX

Storm · Weather · Toon / Realistic · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/storm/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/storm

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

lightning

```js
const handle = fx.loop('weather/storm:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/toon.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

## Realistic

lightning

```js
const handle = fx.loop('weather/storm:lightning', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/realistic.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/storm_bolt_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt_rim.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## Похожие эффекты

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
