# Powerup · Pickup / collectible | Tavlei FX

Powerup · Pickup / collectible · Toon · Lightning · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/powerup/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/powerup

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/powerup/events.json)

## Toon

lightning, neutral

three.js

```js
const handle = fx.loop('pickup/powerup:lightning', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/powerup", transform, element: "lightning", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/powerup/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/powerup/toon.fx.json)

Длительность  2.4 s
Фазы  loop → proc

## Похожие эффекты

- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/chest_open/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
