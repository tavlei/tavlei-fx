# Fog · Weather | Tavlei FX

Fog · Weather · Toon / Realistic · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/fog/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/fog

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.json)

Длительность  24.5 s
Фазы  intro → loop → outro

## Realistic

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.json)

Длительность  9.5 s
Фазы  intro → loop → outro

## Похожие эффекты

- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/haze/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
