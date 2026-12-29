# Thorn line · Line / wave | Tavlei FX

Thorn line · Line / wave · Toon · Earth · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/thorn_line/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/thorn_line

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/thorn_line/events.json)

## Toon

earth, nature

three.js

```js
fx.play('line_wave/thorn_line:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/thorn_line", from: transform, to: target, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/thorn_line/toon.fx.json)

Длительность  2 s
Фазы  anticipation → travel → impact → linger → dissipation

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/fissure/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wall/index.md)
- [line_wave/wave · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/wave/index.md)
- [line_wave/burning_trail · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/line_wave/burning_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
