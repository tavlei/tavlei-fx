# Curse · Status effect | Tavlei FX

Curse · Status effect · Toon · Dark · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/curse/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/curse

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/curse/events.json)

## Toon

dark

three.js

```js
const handle = fx.status(target, 'status/curse:dark', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/curse", seconds: 3f, element: "dark", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/curse/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/curse/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [status/blind · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/blind/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/doom/index.md)
- [status/fear · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/fear/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
