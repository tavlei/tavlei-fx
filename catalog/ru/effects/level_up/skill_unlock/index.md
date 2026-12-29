# Skill unlock · Level up | Tavlei FX

Skill unlock · Level up · Toon · Arcane · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/skill_unlock/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/skill_unlock

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/level_up/skill_unlock/events.json)

## Toon

arcane, neutral

three.js

```js
fx.play('level_up/skill_unlock:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/skill_unlock", transform.position, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/skill_unlock/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/level_up/skill_unlock/toon.fx.json)

Длительность  2 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/pillar/index.md)
- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/ring/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/evolve/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
