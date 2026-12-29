# Bolt · Projectile | Tavlei FX

Bolt · Projectile · Toon / Realistic · Arcane · Ice · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bolt/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bolt

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bolt/events.json)

## Toon

arcane, ice, lightning, neutral

three.js

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bolt", from: transform, to: target, element: "lightning", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bolt/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bolt/toon.fx.json)

Длительность  1 s
Фазы  anticipation → travel → impact → linger

## Realistic

lightning

three.js

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bolt", from: transform, to: target, element: "lightning", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bolt/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bolt/realistic.fx.json)

Длительность  1.5 s
Фазы  anticipation → travel → impact → linger

### Происхождение ресурсов

- [textures/flipbooks/k6lite/electric_arc_c_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_c_s702.png.provenance.json)

## Похожие эффекты

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/orb/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
