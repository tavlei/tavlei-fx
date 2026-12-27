# Spores · Weather | Tavlei FX

Spores · Weather · Toon · Nature · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/spores/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/spores

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

nature, neutral, poison

```js
const handle = fx.loop('weather/spores:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)
- [textures/toon/orb_halo.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb_halo.png.provenance.json)

## Похожие эффекты

- [weather/leaves · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/leaves/index.md)
- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/petals/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
