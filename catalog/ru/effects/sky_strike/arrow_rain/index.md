# Arrow rain · Sky strike / meteor | Tavlei FX

Arrow rain · Sky strike / meteor · Toon · Fire · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/arrow_rain/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  sky_strike/arrow_rain

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/sky_strike/arrow_rain/events.json)

## Toon

fire, neutral, physical

three.js

```js
fx.play('sky_strike/arrow_rain:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("sky_strike/arrow_rain", transform.position, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/arrow_rain/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/sky_strike/arrow_rain/toon.fx.json)

Длительность  2.2 s
Фазы  telegraph → travel → impact → linger → dissipation

## Похожие эффекты

- [sky_strike/meteor · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/meteor/index.md)
- [sky_strike/airstrike · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/airstrike/index.md)
- [sky_strike/artillery · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/artillery/index.md)
- [sky_strike/barrage · Sky strike / meteor](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/sky_strike/barrage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
