# Wall · Line / wave | Tavlei FX

Wall · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wall/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wall

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

earth, fire, ice, lightning, water, wind

```js
fx.play('line_wave/wall:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wall/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/line_wave/wall/toon.fx.json)

Длительность  2.1 s
Фазы  anticipation → travel → impact → hold → dissipation

## Похожие эффекты

- [line_wave/burning_trail · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/burning_trail/index.md)
- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/geysers/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
