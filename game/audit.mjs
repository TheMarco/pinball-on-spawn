// Which lamps never lit and which sounds never played, over robot games of every scene: node game/audit.mjs [minutes each]
import * as M from '../spawn/game/machine.js';
import fs from 'fs';
const mins = +(process.argv[2] || 6), scene = process.argv[3] || '', mode = process.argv[4] || 'pro';
const heard = new Map(); M.host.play = (n) => { n = String(n).toLowerCase(); heard.set(n, (heard.get(n) || 0) + 1); }; M.host.log = () => {};
M.P.reseed(5 * 7919); M.host.params = ['', 'bot', mode, scene, '1.5', '1']; M.start();
const lamps = Object.keys(M.T).filter((k) => /^l_/.test(k)), lit = new Map();
for (let i = 0; i < mins * 60000; i++) { M.tick(); if (i % 16 === 0) M.frame(); if (i % 50 === 0) for (const k of lamps) { const s = M.T[k].state; if (s && s !== 0) lit.set(k, (lit.get(k) || 0) + 1); } }
fs.writeFileSync(`build/bot/audit-${scene || 'plain'}-${mode}.json`, JSON.stringify({ lamps, lit: [...lit.keys()], heard: [...heard] }));
