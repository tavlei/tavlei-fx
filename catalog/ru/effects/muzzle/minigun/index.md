# Minigun · Muzzle flash | Tavlei FX

Minigun · Muzzle flash · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/minigun/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/minigun

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/minigun/events.json)

## Toon

neutral, physical

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('muzzle/minigun:physical', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("muzzle/minigun", transform, element: "physical", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/minigun/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/minigun/toon.fx.json)

Длительность  0.59 s
Фазы  intro → loop → outro

## Realistic

physical

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('muzzle/minigun:physical', target, { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("muzzle/minigun", transform, element: "physical", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/minigun/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/minigun/realistic.fx.json)

Длительность  1.1099999999999999 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Похожие эффекты

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/cannon/index.md)
- [muzzle/grenade_launcher · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/grenade_launcher/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/gun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
