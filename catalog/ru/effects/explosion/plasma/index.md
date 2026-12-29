# Plasma · Explosion | Tavlei FX

Plasma · Explosion · Toon · Tech · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/plasma/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/plasma

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/plasma/events.json)

## Toon

tech

three.js

```js
fx.play('explosion/plasma:tech', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/plasma", transform.position, element: "tech", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/plasma/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/plasma/toon.fx.json)

Длительность  2.1 s
Фазы  anticipation → impact → hold → linger → dissipation

## Похожие эффекты

- [explosion/emp · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/emp/index.md)
- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/barrel/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
