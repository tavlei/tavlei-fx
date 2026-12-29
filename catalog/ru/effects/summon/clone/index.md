# Clone · Summon | Tavlei FX

Clone · Summon · Toon · Neutral · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/clone/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/clone

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/summon/clone/events.json)

## Toon

neutral, water

three.js

```js
fx.play('summon/clone:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/clone", transform.position, element: "water", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/clone/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/summon/clone/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → dissipation

## Похожие эффекты

- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/elemental_form/index.md)
- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/rise/index.md)
- [summon/swarm · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/swarm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
