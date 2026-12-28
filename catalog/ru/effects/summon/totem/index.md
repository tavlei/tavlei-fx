# Totem · Summon | Tavlei FX

Totem · Summon · Toon · Arcane · Dark · Holy · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/totem/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/totem

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

arcane, dark, holy, nature

three.js

```js
fx.play('summon/totem:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("summon/totem", transform.position, element: "arcane", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.json)

Длительность  2 s
Фазы  anticipation → impact → hold → dissipation

## Похожие эффекты

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/rise/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
