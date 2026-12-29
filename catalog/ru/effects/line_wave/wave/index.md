# Wave · Line / wave | Tavlei FX

Wave · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wave/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wave

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wave/events.json)

## Toon

earth, fire, ice, lightning, water, wind

three.js

```js
fx.play('line_wave/wave:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/wave", from: transform, to: target, element: "water", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.json)

Длительность  1.9 s
Фазы  anticipation → travel → impact → linger → dissipation

## Похожие эффекты

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/geysers/index.md)
- [line_wave/tidal · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/tidal/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
