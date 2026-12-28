// A narrow laminar ribbon falls from the mouth into the front of the basin.
// The splash is placed at the intersection of the arc with the water level.
import { waters, fixture, jet, landing, pool } from '../../../spec/src/waterworks';
const period = 2.4;
const origin = 1.505,
  level = 0.358,
  speed = 1.431;
const hit = 0.312 + speed * Math.sqrt((2 * (origin - level)) / 9.81);
export default waters('stone_lion_spout', 1331, period, [
  ...fixture('lion', period, 3.297),
  ...pool('water', 'loop', [0, 0.341, 0.469], 2.219, period),
  ...jet('pour', [0, origin, 0.312], [0, 0, speed], 0.485, period, 0.178),
  ...landing('lap', [0, level, hit], period, 1.113),
]);
