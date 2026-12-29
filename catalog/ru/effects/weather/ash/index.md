# Ash · Weather | Tavlei FX

Ash · Weather · Toon / Realistic · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/ash

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/ash", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/toon.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

## Realistic

fire

three.js

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/ash", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/realistic.fx.json)

Длительность  5.4 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/weather_ash_flakes_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes_soft.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)

## Похожие эффекты

- [weather/heat_haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/heat_haze/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
