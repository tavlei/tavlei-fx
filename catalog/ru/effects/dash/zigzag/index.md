# Zigzag · Dash / blink trail | Tavlei FX

Zigzag · Dash / blink trail · Toon · Lightning · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/zigzag/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/zigzag

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/zigzag/events.json)

## Toon

lightning, wind

three.js

```js
fx.play('dash/zigzag:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/zigzag", from: transform, to: target, element: "lightning", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/zigzag/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/zigzag/toon.fx.json)

Длительность  0.85 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/leap/index.md)
- [dash/afterimage · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/afterimage/index.md)
- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/dash/air_dash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
