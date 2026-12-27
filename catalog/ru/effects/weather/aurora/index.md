# Aurora · Weather | Tavlei FX

Aurora · Weather · Toon · Arcane · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/aurora

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, ice

```js
const handle = fx.loop('weather/aurora:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/aurora/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/aurora/toon.fx.json)

Длительность  6 s
Фазы  loop

### Происхождение ресурсов

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## Похожие эффекты

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/haze/index.md)
- [weather/heat_haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/heat_haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
