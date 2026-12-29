# Soul · Death / disintegrate | Tavlei FX

Soul · Death / disintegrate · Toon · Dark · Holy · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/soul/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/soul

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/soul/events.json)

## Toon

dark, holy

three.js

```js
fx.play('death/soul:dark', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/soul", transform.position, element: "dark", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/soul/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/soul/toon.fx.json)

Длительность  1.55 s
Фазы  anticipation → impact → linger → dissipation

## Похожие эффекты

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/burn_away/index.md)
- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/crumble/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/death/disintegrate/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
