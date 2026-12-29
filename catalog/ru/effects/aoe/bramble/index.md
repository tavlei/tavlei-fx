# Bramble · Area burst at a point | Tavlei FX

Bramble · Area burst at a point · Toon · Nature · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/bramble/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/bramble

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/bramble/events.json)

## Toon

nature, poison

three.js

```js
fx.play('aoe/bramble:nature', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/bramble", transform.position, element: "nature", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/bramble/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/bramble/toon.fx.json)

Длительность  1.75 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/toon/spike_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/eruption/index.md)
- [aoe/lotus · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/lotus/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
