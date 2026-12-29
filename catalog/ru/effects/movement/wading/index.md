# Wading · Movement polish | Tavlei FX

Wading · Movement polish · Toon · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/wading/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/wading

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/wading/events.json)

## Toon

water

three.js

```js
fx.play('movement/wading:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("movement/wading", transform.position, element: "water", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/wading/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/wading/toon.fx.json)

Длительность  1.3 s
Фазы  impact → dissipation

## Похожие эффекты

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/footstep/index.md)
- [movement/swim · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/swim/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
