# Weapon drop · Pickup / collectible | Tavlei FX

Weapon drop · Pickup / collectible · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/weapon_drop/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/weapon_drop

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

neutral

three.js

```js
const handle = fx.loop('pickup/weapon_drop:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/weapon_drop", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/weapon_drop/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/weapon_drop/toon.fx.json)

Длительность  2.4 s
Фазы  loop → proc

## Похожие эффекты

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/collect_burst/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/key/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
