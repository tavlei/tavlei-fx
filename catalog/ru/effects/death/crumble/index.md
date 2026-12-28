# Crumble · Death / disintegrate | Tavlei FX

Crumble · Death / disintegrate · Toon · Earth · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/crumble/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/crumble

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

earth, neutral

three.js

```js
fx.play('death/crumble:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/crumble", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/crumble/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/crumble/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → linger → dissipation

## Похожие эффекты

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/burn_away/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/disintegrate/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/dissolve_out/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
