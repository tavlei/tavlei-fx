# Mine · Zone / ground hazard | Tavlei FX

Mine · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/mine/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/mine

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/mine/events.json)

## Toon

dark, fire, holy, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/mine:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/mine", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/mine/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/mine/toon.fx.json)

Длительность  2.35 s
Фазы  intro → loop → outro

## Realistic

fire, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/mine:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/mine", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/mine/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/mine/realistic.fx.json)

Длительность  4.8 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/zone_mine_scorch.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_scorch.png.provenance.json)
- [textures/procedural/zone_mine_cracks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_cracks.png.provenance.json)
- [textures/procedural/zone_mine_casing.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_casing.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Похожие эффекты

- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/trap/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
