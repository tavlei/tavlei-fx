# Rise · Summon | Tavlei FX

Rise · Summon · Toon · Arcane · Dark · Holy · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/rise/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/rise

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/rise/events.json)

## Toon

arcane, dark, holy, nature

three.js

```js
fx.play('summon/rise:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/rise", transform.position, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/rise/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/rise/toon.fx.json)

Длительность  1.8 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/drop/index.md)
- [summon/totem · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/totem/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
