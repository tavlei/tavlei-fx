# Stomp · Ground slam / cracks | Tavlei FX

Stomp · Ground slam / cracks · Toon · Earth · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/stomp/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/stomp

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/stomp/events.json)

## Toon

earth, ice

three.js

```js
fx.play('ground_slam/stomp:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/stomp", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/stomp/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/stomp/toon.fx.json)

Длительность  1.1 s
Фазы  anticipation → impact → hold → dissipation

### Происхождение ресурсов

- [textures/toon/crack_sharp_lip_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s2.png.provenance.json)
- [textures/toon/crack_sharp_rim_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s2.png.provenance.json)

## Похожие эффекты

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/crack/index.md)
- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/ground_slam/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
