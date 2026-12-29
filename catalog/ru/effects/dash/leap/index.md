# Leap · Dash / blink trail | Tavlei FX

Leap · Dash / blink trail · Toon · Fire · Lightning · Neutral · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/leap/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/leap

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/leap/events.json)

## Toon

fire, lightning, neutral, wind

three.js

```js
fx.play('dash/leap:wind', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/leap", from: transform, to: target, element: "wind", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/leap/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/leap/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/air_dash/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/dash/index.md)
- [dash/speed_lines · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/speed_lines/index.md)
- [dash/zigzag · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/zigzag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
