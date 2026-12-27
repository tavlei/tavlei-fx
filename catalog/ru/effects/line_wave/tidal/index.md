# Tidal · Line / wave | Tavlei FX

Tidal · Line / wave · Toon · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/tidal/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/tidal

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

water

```js
fx.play('line_wave/tidal:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/tidal/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/tidal/toon.fx.json)

Длительность  1.75 s
Фазы  anticipation → travel → impact → linger → dissipation

## Похожие эффекты

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/geysers/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
