# Fire whirl · Vortex / tornado | Tavlei FX

Fire whirl · Vortex / tornado · Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/fire_whirl/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/fire_whirl

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('vortex/fire_whirl:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/fire_whirl", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/fire_whirl/toon.fx.json)

Длительность  1.72 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/braid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/braid.png.provenance.json)

## Похожие эффекты

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/tornado/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/vortex/whirlpool/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
