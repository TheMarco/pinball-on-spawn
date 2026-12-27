// Where a ball was in the seconds before a moment: node game/trace.mjs mode scene error seed fromSec toSec   (prints balls four times a second)
import * as M from '../spawn/game/machine.js';
const [mode = 'pro', scene = '', err = '1.5', seed = '3', from = '0', to = '10'] = process.argv.slice(2);
M.P.reseed(+seed * 7919); M.host.params = ['', 'bot', mode, scene, err, '1']; M.host.log = (...a) => { const s = a.join(' '); if (/SEARCH/.test(s)) console.log((M.P.clock.ms / 1000).toFixed(1), s); };
M.start(); for (let i = 0; i < +to * 1000; i++) { M.tick(); if (i % 16 === 0) M.frame(); if (i >= +from * 1000 && i % 250 === 0) console.log((i / 1000).toFixed(2), M.P.balls.filter((b) => process.env.ALL || (b.y < 600 && b.x < 860)).map((b) => [b.x.toFixed(1), b.y.toFixed(1), b.z.toFixed(0), 'v', b.velx.toFixed(2), b.vely.toFixed(2)].join(' ')).join(' | ')); }
