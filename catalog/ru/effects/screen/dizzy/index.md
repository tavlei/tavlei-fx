# Dizzy · Screen effect | Tavlei FX

Dizzy · Screen effect · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/dizzy/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/dizzy

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/dizzy/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('screen/dizzy:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("screen/dizzy", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/dizzy/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/dizzy/toon.fx.json)

Длительность  2.55 s
Фазы  intro → loop → outro

## Похожие эффекты

- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/flash/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/speed_lines/index.md)
- [screen/transition · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/screen/transition/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
