# Chest open · Pickup / collectible | Tavlei FX

Chest open · Pickup / collectible · Toon · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/chest_open/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/chest_open

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/events.json)

## Toon

holy, neutral

three.js

```js
const handle = fx.loop('pickup/chest_open:holy', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/chest_open", transform, element: "holy", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/chest_open/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/chest_open/toon.fx.json)

Длительность  2.4 s
Фазы  loop → proc

## Похожие эффекты

- [pickup/heart · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/heart/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/ammo/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
