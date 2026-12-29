# Pop · Death / disintegrate | Tavlei FX

Pop · Death / disintegrate · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/pop/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/pop

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/pop/events.json)

## Toon

neutral

three.js

```js
fx.play('death/pop:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/pop", transform.position, element: "neutral", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/pop/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/pop/toon.fx.json)

Длительность  0.8 s
Фазы  impact → linger → dissipation

## Похожие эффекты

- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/crumble/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/dissolve_out/index.md)
- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/burn_away/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
