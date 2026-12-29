# Freeze · Status effect | Tavlei FX

Freeze · Status effect · Toon / Realistic · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/freeze/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/freeze

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/freeze/events.json)

## Toon

ice

three.js

```js
const handle = fx.status(target, 'status/freeze:ice', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/freeze", seconds: 3f, element: "ice", style: "toon");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/freeze/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/freeze/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Realistic

ice

three.js

```js
const handle = fx.status(target, 'status/freeze:ice', { seconds: 3, style: 'realistic' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/freeze", seconds: 3f, element: "ice", style: "realistic");
// On teardown, call handle.Remove();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/freeze/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/freeze/realistic.fx.json)

Длительность  5 s
Фазы  proc → loop → outro

### Происхождение ресурсов

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/procedural/freeze_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/freeze_chip.png.provenance.json)

## Похожие эффекты

- [status/chill · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/chill/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
