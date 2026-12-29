// The optional starter runs against the same exported files as a host game.
export function starter(filename) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tavlei FX · Placement</title>
  <style>
    body { margin:0; background:#142037; color:#fff; font:16px/1.5 system-ui }
    button, p { position:fixed; margin:15px; border-radius:8px; padding:10px 15px }
    button { bottom:0; left:0; font:inherit; cursor:pointer; border:none }
    canvas { display:block }
  </style>
</head>
<body>
  <p>Loading…</p>
  <button disabled>Play again</button>
  <script type="module" src="./main.js"></script>
</body>
</html>
`;
  const js = `import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { attachEffect } from './attachment.mjs'
import { createFx } from './${filename}'

async function main() {
  const scene = new T.Scene()
  const renderer = new T.WebGLRenderer({ antialias: true })
  renderer.setClearColor(0x142037)
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  document.body.append(renderer.domElement)
  const camera = new T.PerspectiveCamera(38, 1, 0.008, 160)
  const orbit = new OrbitControls(camera, renderer.domElement)
  const gltf = await new GLTFLoader().loadAsync('model.glb')
  scene.add(gltf.scene)
  const mixer = new T.AnimationMixer(gltf.scene)
  mixer.clipAction(gltf.animations.find(a => a.name === 'Idle')).play()
  mixer.update(0)
  const fx = await createFx({ scene, renderer, camera })
  const effect = attachEffect(gltf.scene, fx)
  const bounds = new T.Box3().setFromObject(gltf.scene, true)
  const center = bounds.getCenter(new T.Vector3())
  const extent = bounds.getSize(new T.Vector3()).length()
  orbit.target.copy(center)

  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    const distance = extent * 1.32 / Math.min(camera.aspect, 1)
    camera.position.copy(center).addScaledVector(new T.Vector3(.22, .34, 1).normalize(), distance)
    orbit.update()
    renderer.setSize(innerWidth, innerHeight)
  }
  resize()
  window.addEventListener('resize', resize)
  const button = document.querySelector('button')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  button.disabled = false
  button.textContent = 'Play effect'
  let playing = !reduced
  button.onclick = () => {
    playing = true
    effect.play()
  }
  document.querySelector('p').remove()
  if (playing) effect.play()
  let last
  renderer.setAnimationLoop(ms => {
    const dt = last === undefined ? 0 : Math.min(.1, (ms - last) / 1000)
    last = ms
    if (playing) {
      mixer.update(.46 * dt)
      fx.update(dt)
    }
    renderer.render(scene, camera)
  })
}
main().catch(() => {
  document.querySelector('p').textContent = 'Run npm install and npm run dev, then open the local Vite address with WebGL 2 enabled.'
})
`;
  return {
    'index.html': html,
    'main.js': js,
    '.gitignore': 'node_modules/\ndist/\n',
    'package.json':
      JSON.stringify(
        {
          name: 'tavlei-fx-placement',
          private: true,
          type: 'module',
          scripts: { dev: 'vite --host 127.0.0.1', build: 'vite build' },
          dependencies: { three: '0.187.0' },
          devDependencies: { vite: '8.4.1' },
        },
        null,
        2,
      ) + '\n',
  };
}
