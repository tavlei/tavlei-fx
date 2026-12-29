# Spit · Projectile | Tavlei FX

Spit · Projectile · Toon · Poison · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/spit/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/spit

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/spit/events.json)

## Toon

poison, water

three.js

```js
fx.play('projectile/spit:poison', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/spit", from: transform, to: target, element: "poison", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/spit/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/spit/toon.fx.json)

Длительность  1.2 s
Фазы  anticipation → travel → impact → linger

## Похожие эффекты

- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bouncing/index.md)
- [projectile/bubble · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/bubble/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
