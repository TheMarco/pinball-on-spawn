// How long balls and games last for a robot: node game/balltime.mjs [mode] [minutes] [seeds]
import * as M from '../spawn/game/machine.js';
const [mode = 'play', mins = '20', seed = '3'] = process.argv.slice(2);
M.P.reseed(+seed * 7919); M.host.params = ['', 'bot', mode, '', '1.5', '1']; M.host.log = () => {}; M.host.play = () => {}; M.start();
const balls = [], games = [], scores = []; let bn = 0, bt = 0, gt = 0, was = false, sc = 0;
for (let i = 0; i < +mins * 60000; i++) { M.tick(); if (i % 16 === 0) M.frame(); if (i % 100) continue; const g = !!M.R.ingame, n = +M.R.ballno || 0;
  if (g && !was) { gt = i; bn = n; bt = i; } if (g && n !== bn) { balls.push((i - bt) / 1000); bn = n; bt = i; } if (!g && was) { balls.push((i - bt) / 1000); games.push((i - gt) / 1000); scores.push(sc); } if (g) sc = +M.R.p[0][0] || 0; was = g; }
const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) * f)] : 0; };
console.log(mode, 'seed', seed, '| games', games.length, '| game length median', q(games, .5).toFixed(0) + ' s', '(shortest', q(games, 0).toFixed(0) + ', longest', q(games, 1).toFixed(0) + ')', '| ball median', q(balls, .5).toFixed(0) + ' s, a quarter under', q(balls, .25).toFixed(0) + ' s', '| score median', Math.round(q(scores, .5)).toLocaleString('en-US'));
