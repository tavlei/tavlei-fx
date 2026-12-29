# Pillar · Level up | Tavlei FX

Pillar · Level up · Toon · Arcane · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/pillar/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/pillar

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/pillar/events.json)

## Toon

arcane, holy

three.js

```js
fx.play('level_up/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/pillar", transform.position, element: "holy", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/pillar/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/pillar/toon.fx.json)

Длительность  2.4 s
Фазы  anticipation → impact → linger

## Похожие эффекты

- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/ring/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
