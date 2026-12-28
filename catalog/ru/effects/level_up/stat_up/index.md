# Stat up · Level up | Tavlei FX

Stat up · Level up · Toon · Nature · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/stat_up/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/stat_up

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

nature, neutral

three.js

```js
fx.play('level_up/stat_up:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("level_up/stat_up", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/stat_up/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/stat_up/toon.fx.json)

Длительность  1.5 s
Фазы  anticipation → impact → linger

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/skill_unlock/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/evolve/index.md)
- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/pillar/index.md)
- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/level_up/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
