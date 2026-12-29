# Thorns · Status effect | Tavlei FX

Thorns · Status effect · Toon · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/thorns/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/thorns

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/events.json)

## Toon

nature

three.js

```js
const handle = fx.status(target, 'status/thorns:nature', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/thorns", seconds: 3f, element: "nature", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.json)

Длительность  3 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/regen/index.md)
- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/root/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
