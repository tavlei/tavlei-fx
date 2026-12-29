# Laser · Muzzle flash | Tavlei FX

Laser · Muzzle flash · Toon / Realistic · Fire · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/laser/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/laser

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/laser/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('muzzle/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/laser", from: transform, to: target, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/toon.fx.json)

Длительность  0.42 s
Фазы  impact → dissipation

## Realistic

fire, lightning

three.js

```js
fx.play('muzzle/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/laser", from: transform, to: target, element: "fire", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/realistic.fx.json)

Длительность  1.15 s
Фазы  impact → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/electric_arc_a_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s704.png.provenance.json)

## Похожие эффекты

- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/cannon/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/magic/index.md)
- [muzzle/musket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/musket/index.md)
- [muzzle/rocket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/muzzle/rocket/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
