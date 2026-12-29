# Ring · Heal | Tavlei FX

Ring · Heal · Toon · Arcane · Holy · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/ring/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/ring

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/events.json)

## Toon

arcane, holy, nature

three.js

```js
fx.play('heal/ring:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("heal/ring", transform.position, element: "holy", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/ring/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/heal/ring/toon.fx.json)

Длительность  1.4 s
Фазы  impact → hold → dissipation

## Похожие эффекты

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/burst/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/revive/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
