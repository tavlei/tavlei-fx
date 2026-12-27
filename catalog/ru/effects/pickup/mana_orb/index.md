# Mana orb · Pickup / collectible | Tavlei FX

Mana orb · Pickup / collectible · Toon · Arcane · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/mana_orb/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/mana_orb

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, water

```js
const handle = fx.loop('pickup/mana_orb:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/mana_orb/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/mana_orb/toon.fx.json)

Длительность  2 s
Фазы  loop → proc

## Похожие эффекты

- [pickup/gem · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/gem/index.md)
- [pickup/xp_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/xp_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
