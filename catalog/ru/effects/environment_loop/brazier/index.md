# Brazier · Environment loop | Tavlei FX

Brazier · Environment loop · Toon / Realistic · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/brazier/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/brazier

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('environment_loop/brazier:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/brazier", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/brazier/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/brazier/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

## Realistic

fire

three.js

```js
const handle = fx.loop('environment_loop/brazier:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/brazier", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/brazier/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/brazier/realistic.fx.json)

Длительность  5.4 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Похожие эффекты

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/campfire/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/candle/index.md)
- [environment_loop/embers · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/embers/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
