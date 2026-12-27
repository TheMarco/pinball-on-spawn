// Every sound a robot game asks for, with its time: node game/soundlog.mjs scene minutes out.json
import * as M from '../spawn/game/machine.js';
import fs from 'fs';
const [scene = '', mins = '5', out = 'build/bot/soundlog.json'] = process.argv.slice(2), ev = [];
M.host.play = (n, loop = 0, vol = 1, pan = 0) => ev.push([M.P.clock.ms, 'p', String(n).toLowerCase(), +loop < 0 ? 1 : 0, +vol || 0, +pan || 0]); M.host.stop = (n) => ev.push([M.P.clock.ms, 's', String(n).toLowerCase()]); M.host.log = () => {};
M.P.reseed(3 * 7919); M.host.params = ['', 'bot', 'pro', scene, '1.5', '1']; M.start();
for (let i = 0; i < +mins * 60000; i++) { M.tick(); if (i % 16 === 0) M.frame(); }
fs.writeFileSync(out, JSON.stringify(ev)); console.log(ev.length, 'events');
