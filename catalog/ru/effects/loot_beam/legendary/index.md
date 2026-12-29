# Legendary · Loot beam (rarity) | Tavlei FX

Legendary · Loot beam (rarity) · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/loot_beam/legendary/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  loot_beam/legendary

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/loot_beam/legendary/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('loot_beam/legendary:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("loot_beam/legendary", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/loot_beam/legendary/toon.fx.json)

Длительность  2.8 s
Фазы  intro → loop → outro

## Похожие эффекты

- [loot_beam/common · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/loot_beam/common/index.md)
- [loot_beam/epic · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/loot_beam/epic/index.md)
- [loot_beam/rare · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/loot_beam/rare/index.md)
- [loot_beam/uncommon · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/loot_beam/uncommon/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
