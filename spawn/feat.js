import {schema as awards} from './ribbons.js';
const keys = Object.keys(awards);
export function step() {
  for (const t of changed('ribbons','player','stamped')) {
    if (!t.player) continue;
    for (let i=0; i<keys.length; i++) {
      const name=keys[i], mask=1<<i;
      if (t.ribbons[name] && !(t.stamped & mask)) {
        spawn({player:t.player, medal:{name, step:1}});
        t.stamped |= mask;
      }
    }
  }
  for (const t of changed('medal')) if (t.medal.done || t.medal.error) destroy(t);
}
