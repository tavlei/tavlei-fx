# Slam · Ground slam / cracks | Tavlei FX

Slam · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/slam/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/slam

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/slam/events.json)

## Toon

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/slam:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/slam", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/slam/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/slam/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → linger

## Realistic

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/slam:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/slam", transform.position, element: "earth", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/slam/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/slam/realistic.fx.json)

Длительность  3 s
Фазы  anticipation → impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/ground_crack_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_a.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/ground_crack_a_seam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_a_seam.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)

## Похожие эффекты

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/crack/index.md)
- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/quake/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
