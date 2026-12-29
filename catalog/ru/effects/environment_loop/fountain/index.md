# Fountain · Environment loop | Tavlei FX

Fountain · Environment loop · Toon · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/fountain/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/fountain

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/fountain/events.json)

## Toon

water

three.js

```js
const handle = fx.loop('environment_loop/fountain:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/fountain", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/fountain/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/fountain/toon.fx.json)

Длительность  4.1 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)

## Похожие эффекты

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/cauldron/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/geyser/index.md)
- [environment_loop/steam_vent · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/steam_vent/index.md)
- [environment_loop/waterfall · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/waterfall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
