# Caltrops · Zone / ground hazard | Tavlei FX

Caltrops · Zone / ground hazard · Toon · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/caltrops/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/caltrops

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/caltrops/events.json)

## Toon

physical

three.js

```js
const handle = fx.loop('zone/caltrops:physical', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/caltrops", transform, element: "physical", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.json)

Длительность  2.7 s
Фазы  intro → loop → outro

## Похожие эффекты

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/sanctuary/index.md)
- [zone/slow_field · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/slow_field/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
