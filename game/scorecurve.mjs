// Where a robot game's score comes from: node game/scorecurve.mjs [scene] [minutes] [mode]   (the biggest single awards, with what the display said at that moment)
import * as M from '../spawn/game/machine.js';
const [scene = '', mins = '10', mode = 'pro'] = process.argv.slice(2); let said = ''; const jumps = [];
M.P.reseed(3 * 7919); M.host.params = ['', 'bot', mode, scene, '1.5', '1']; M.host.log = () => {}; M.host.play = (n) => { n = String(n); if (n.startsWith('sfx_') || n.startsWith('vo_')) said = n; }; M.start();
let last = 0, tot = 0, ms0 = 0, stageTot = 0; const score = () => { try { return +M.R.p[0][0] || 0; } catch { return 0; } };
for (let i = 0; i < +mins * 60000; i++) { M.tick(); if (i % 16 === 0) M.frame(); if (i % 100 === 0) { const s = score(); if (s < last) { tot += last; last = 0; } { const m = +M.R.modesum || 0; if (m > ms0) stageTot += m - ms0; ms0 = m; } if (s - last > 0) jumps.push([s - last, i / 1000, said, +M.R.moden, M.R.trainon ? 'train' : M.R.rsion ? 'rsi' : M.R.swarmon ? 'swarm' : M.R.hardon ? 'hard' : M.R.finon ? 'final' : '']); last = s; } }
tot += last; jumps.sort((a, b) => b[0] - a[0]); const f = (n) => n.toLocaleString('en-US');
console.log('total', f(tot), 'in', jumps.length, 'scoring tenths of a second'); let acc = 0;
for (const k of [1, 5, 20, 100]) { const s = jumps.slice(0, k).reduce((a, j) => a + j[0], 0); console.log('  biggest', k, 'moments:', (100 * s / tot).toFixed(0) + '% of the score'); }
for (const j of jumps.slice(0, 8)) console.log('  ', f(j[0]).padStart(16), 'at', j[1].toFixed(0).padStart(4) + ' s', 'stage', j[3], j[4], j[2]);
console.log('  paid by stages (hits and completions, whatever else was running):', (100 * stageTot / tot).toFixed(0) + '%');
const by = {}; for (const j of jumps) { const k = j[4] || (j[3] >= 0 ? 'stage' : 'plain play'); by[k] = (by[k] || 0) + j[0]; } console.log('  by what was running:', Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / tot).toFixed(0) + '%').join(', '));
