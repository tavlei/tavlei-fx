# Tornado · Vortex / tornado | Tavlei FX

Tornado · Vortex / tornado · Toon / Realistic · Fire · Ice · Lightning · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/tornado/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/tornado

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/events.json)

## Toon

fire, ice, lightning, neutral, wind

three.js

```js
const handle = fx.loop('vortex/tornado:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/tornado", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/toon.fx.json)

Длительность  3.1 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Realistic

fire, ice, lightning, wind

three.js

```js
const handle = fx.loop('vortex/tornado:wind', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/tornado", transform, element: "wind", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/realistic.fx.json)

Длительность  4.9 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_up.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_down.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## Похожие эффекты

- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/fire_whirl/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
