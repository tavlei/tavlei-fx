# Overheat · Status effect | Tavlei FX

Overheat · Status effect · Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/overheat/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/overheat

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/overheat/events.json)

## Toon

fire

three.js

```js
const handle = fx.status(target, 'status/overheat:fire', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/overheat", seconds: 3f, element: "fire", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/overheat/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/overheat/toon.fx.json)

Длительность  1.6 s
Фазы  loop → proc

## Похожие эффекты

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/burn · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/burn/index.md)
- [status/dissolve · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/dissolve/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/madness/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
