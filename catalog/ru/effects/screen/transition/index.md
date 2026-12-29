# Transition · Screen effect | Tavlei FX

Transition · Screen effect · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/transition/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/transition

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/transition/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('screen/transition:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("screen/transition", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/transition/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/transition/toon.fx.json)

Длительность  1.27 s
Фазы  intro → loop → outro

## Похожие эффекты

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/flash/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/speed_lines/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
