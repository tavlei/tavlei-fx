# Hover · Movement polish | Tavlei FX

Hover · Movement polish · Toon · Lightning · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/hover/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/hover

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/hover/events.json)

## Toon

lightning, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('movement/hover:lightning', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("movement/hover", transform, element: "lightning", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/hover/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/hover/toon.fx.json)

Длительность  2.7 s
Фазы  intro → loop → outro

## Похожие эффекты

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/double_jump/index.md)
- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/footstep/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/glide/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/jump/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
