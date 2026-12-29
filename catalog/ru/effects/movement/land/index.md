# Land · Movement polish | Tavlei FX

Land · Movement polish · Toon · Earth · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/land/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/land

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/land/events.json)

## Toon

earth, neutral

three.js

```js
fx.play('movement/land:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/land", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/land/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/land/toon.fx.json)

Длительность  0.9 s
Фазы  impact → dissipation

## Похожие эффекты

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/footstep/index.md)
- [movement/skid · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/skid/index.md)
- [movement/slide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/slide/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
