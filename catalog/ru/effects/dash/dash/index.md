# Dash · Dash / blink trail | Tavlei FX

Dash · Dash / blink trail · Toon · Fire · Lightning · Neutral · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/dash/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/dash

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, lightning, neutral, wind

```js
fx.play('dash/dash:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/dash/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/dash/toon.fx.json)

Длительность  1 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/air_dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/leap/index.md)
- [dash/speed_lines · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/speed_lines/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
