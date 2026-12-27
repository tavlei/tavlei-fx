# Snow · Weather | Tavlei FX

Snow · Weather · Toon / Realistic · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/snow/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/snow

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.json)

Длительность  2.9 s
Фазы  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/snow_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake.png.provenance.json)
- [textures/procedural/snow_flake_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake_soft.png.provenance.json)

## Похожие эффекты

- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
