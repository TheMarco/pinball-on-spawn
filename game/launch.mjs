// The real plunger, by hand: how far each length of pull sends the ball. node game/launch.mjs ms
import * as M from '../spawn/game/machine.js';
const hold = +process.argv[2]; M.host.log = () => {}; M.start(); let n = 0; const run = (ms, f) => { for (let i = 0; i < ms; i++) { M.tick(); if (n++ % 16 === 0) M.frame(); if (f) f(); } };
const lane = () => M.P.balls.find((b) => !b.lock && b.x > 868); run(6000); M.key('startgame', true); run(80); M.key('startgame', false); run(5000);
const b = lane(); if (!b) { console.log(hold, 'no ball in the lane', M.P.balls.map((b) => [b.x | 0, b.y | 0, !!b.lock])); process.exit(1); }
const y0 = b.y; M.key('plunger', true); run(hold); M.key('plunger', false); let top = b.y, v = 0, out = 0; run(4000, () => { top = Math.min(top, b.y); v = Math.min(v, b.vely); if (!out && b.x < 860 && b.y < 1700) out = M.P.clock.ms; });
console.log('hold', hold, 'ms  start y', y0.toFixed(0), ' speed', v.toFixed(1), ' highest y', top.toFixed(0), out ? ' into play' : ' back in the lane', ' now', b.x.toFixed(0), b.y.toFixed(0));
