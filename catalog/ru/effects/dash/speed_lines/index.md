# Speed lines · Dash / blink trail | Tavlei FX

Speed lines · Dash / blink trail · Toon · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/speed_lines/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/speed_lines

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

wind

```js
fx.play('dash/speed_lines:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/speed_lines/toon.fx.json)

Длительность  1 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/air_dash/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/leap/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
