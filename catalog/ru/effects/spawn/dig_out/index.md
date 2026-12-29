# Dig out · Spawn / appear | Tavlei FX

Dig out · Spawn / appear · Toon · Earth · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/dig_out/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/dig_out

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/dig_out/events.json)

## Toon

earth

three.js

```js
fx.play('spawn/dig_out:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/dig_out", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dig_out/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dig_out/toon.fx.json)

Длительность  1.3 s
Фазы  anticipation → impact → dissipation

### Происхождение ресурсов

- [textures/toon/crack_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_lip.png.provenance.json)
- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## Похожие эффекты

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/beam_in/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/dissolve_in/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/drop_pod/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
