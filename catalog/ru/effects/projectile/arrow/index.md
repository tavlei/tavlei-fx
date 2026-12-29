# Arrow · Projectile | Tavlei FX

Arrow · Projectile · Toon / Realistic · Fire · Ice · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/arrow/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/arrow

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/events.json)

## Toon

fire, ice, neutral, physical

three.js

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/arrow", from: transform, to: target, element: "physical", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/toon.fx.json)

Длительность  1 s
Фазы  anticipation → travel → impact → linger

## Realistic

fire, ice, physical

three.js

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/arrow", from: transform, to: target, element: "physical", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/realistic.fx.json)

Длительность  1.6 s
Фазы  anticipation → travel → impact → linger

## Похожие эффекты

- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/grenade/index.md)
- [projectile/missile · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/missile/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
