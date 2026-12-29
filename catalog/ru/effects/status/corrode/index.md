# Corrode · Status effect | Tavlei FX

Corrode · Status effect · Toon · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/corrode/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/corrode

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/events.json)

## Toon

poison

three.js

```js
const handle = fx.status(target, 'status/corrode:poison', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/corrode", seconds: 3f, element: "poison", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/corrode/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/corrode/toon.fx.json)

Длительность  2.0500000000000003 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
