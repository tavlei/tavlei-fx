# Roll · Dash / blink trail | Tavlei FX

Roll · Dash / blink trail · Toon · Earth · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/roll/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/roll

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

earth, neutral

```js
fx.play('dash/roll:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/roll/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/dash/roll/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [dash/afterimage · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/afterimage/index.md)
- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/air_dash/index.md)
- [dash/charge · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/charge/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/dash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
