# Invisible · Status effect | Tavlei FX

Invisible · Status effect · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/invisible/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/invisible

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/invisible/events.json)

## Toon

neutral

three.js

```js
const handle = fx.status(target, 'status/invisible:neutral', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/invisible", seconds: 3f, element: "neutral", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/invisible/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/invisible/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/empower · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/empower/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/focus/index.md)
- [status/marked · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/marked/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
