# Madness · Status effect | Tavlei FX

Madness · Status effect · Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/madness/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/madness

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/madness/events.json)

## Toon

fire

three.js

```js
const handle = fx.status(target, 'status/madness:fire', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/madness", seconds: 3f, element: "fire", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/madness/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/madness/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/burn · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/burn/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/dissolve/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
