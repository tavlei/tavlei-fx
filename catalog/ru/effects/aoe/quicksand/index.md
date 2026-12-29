# Quicksand · Area burst at a point | Tavlei FX

Quicksand · Area burst at a point · Toon · Earth · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/quicksand/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/quicksand

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/quicksand/events.json)

## Toon

earth

three.js

```js
fx.play('aoe/quicksand:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/quicksand", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.json)

Длительность  2.3 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)

## Похожие эффекты

- [aoe/blizzard · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/blizzard/index.md)
- [aoe/acid_rain · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/acid_rain/index.md)
- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/bramble/index.md)
- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/cage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
