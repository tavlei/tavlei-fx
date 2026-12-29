# Chimney smoke · Environment loop | Tavlei FX

Chimney smoke · Environment loop · Toon · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/chimney_smoke/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/chimney_smoke

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/chimney_smoke/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('environment_loop/chimney_smoke:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/chimney_smoke", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/chimney_smoke/toon.fx.json)

Длительность  5.4 s
Фазы  intro → loop → outro

## Похожие эффекты

- [environment_loop/dust_motes · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/dust_motes/index.md)
- [environment_loop/light_shafts · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/light_shafts/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
