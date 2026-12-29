# Spikes · Ground slam / cracks | Tavlei FX

Spikes · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/spikes/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/spikes

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/spikes/events.json)

## Toon

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/spikes:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/spikes", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/spikes/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/spikes/toon.fx.json)

Длительность  1.7 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/toon/spike_band_edge.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band_edge.png.provenance.json)

## Realistic

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/spikes:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/spikes", transform.position, element: "earth", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/spikes/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/spikes/realistic.fx.json)

Длительность  2.4 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/rock_facets.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_facets.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)

## Похожие эффекты

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/crack/index.md)
- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/slam/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
