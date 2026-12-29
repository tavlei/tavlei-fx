# Circle · Area burst at a point | Tavlei FX

Circle · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/circle/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/circle

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/circle/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/circle:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/circle", transform.position, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/circle/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/circle/toon.fx.json)

Длительность  1.6 s
Фазы  telegraph → impact → linger

## Realistic

ice

three.js

```js
fx.play('aoe/circle:ice', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/circle", transform.position, element: "ice", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/circle/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/circle/realistic.fx.json)

Длительность  1.8 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/k6lite/magic_rune_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_rune_a_s701.png.provenance.json)

## Похожие эффекты

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/cage/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/eruption/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/firestorm/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
