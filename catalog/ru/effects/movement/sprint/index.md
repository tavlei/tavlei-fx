# Sprint · Movement polish | Tavlei FX

Sprint · Movement polish · Toon · Earth · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/sprint/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/sprint

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/sprint/events.json)

## Toon

earth, wind

three.js

```js
fx.play('movement/sprint:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/sprint", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/sprint/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/sprint/toon.fx.json)

Длительность  1.2 s
Фазы  release → dissipation

## Похожие эффекты

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/footstep/index.md)
- [movement/land · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/land/index.md)
- [movement/skid · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/skid/index.md)
- [movement/slide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/slide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
