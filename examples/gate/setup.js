import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { linkSwitches } from './link-switches.mjs';

const loader = new GLTFLoader();
const ids = ['finch-lever', 'lily-plate', 'sun-mirror', 'owl-door'];
const props = await Promise.all(ids.map((id) => loader.loadAsync('models/' + id + '.glb')));
props.forEach(({ scene: root }, i) => {
  root.position.x = i * 4 - 6;
  scene.add(root);
});
const gate = linkSwitches(props);

// Call from the lever input. Reversing during motion is safe.
function lever(on) {
  gate.go(on);
}

// Call once per simulation step. Use seconds.
function tick(dt) {
  for (const cue of gate.update(dt)) {
    console.log(ids[cue.index], cue.active, cue.cue);
  }
  return gate.open;
}
