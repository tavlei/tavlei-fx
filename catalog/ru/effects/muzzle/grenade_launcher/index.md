# Grenade launcher · Muzzle flash | Tavlei FX

Grenade launcher · Muzzle flash · Toon / Realistic · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/grenade_launcher/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/grenade_launcher

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/grenade_launcher/events.json)

## Toon

neutral, physical

three.js

```js
fx.play('muzzle/grenade_launcher:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/grenade_launcher", from: transform, to: target, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/toon.fx.json)

Длительность  0.75 s
Фазы  impact → dissipation

## Realistic

physical

three.js

```js
fx.play('muzzle/grenade_launcher:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/grenade_launcher", from: transform, to: target, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/grenade_launcher/realistic.fx.json)

Длительность  1.6 s
Фазы  impact → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Похожие эффекты

- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/cannon/index.md)
- [muzzle/gun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/gun/index.md)
- [muzzle/minigun · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/minigun/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
