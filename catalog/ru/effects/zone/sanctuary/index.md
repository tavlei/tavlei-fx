# Sanctuary · Zone / ground hazard | Tavlei FX

Sanctuary · Zone / ground hazard · Toon · Nature · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/sanctuary/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/sanctuary

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/sanctuary/events.json)

## Toon

nature, water

three.js

```js
const handle = fx.loop('zone/sanctuary:nature', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/sanctuary", transform, element: "nature", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/sanctuary/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/sanctuary/toon.fx.json)

Длительность  3.5 s
Фазы  intro → loop → outro

## Похожие эффекты

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/trap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
