// The test robot of the table, without a screen: node game/bot.mjs mode [scene] [error] [minutes] [seed]
import * as M from '../spawn/game/machine.js';
const [mode = 'pro', scene = '', err = '1.5', mins = '10', seed = '1', step = '1'] = process.argv.slice(2);
M.P.reseed(+seed * 7919); M.host.params = ['', 'bot', mode, scene, err, step]; let esc = 0; M.host.log = (...a) => { const s = a.join(' '); if (!/^BEAT/.test(s) || process.env.BEAT) console.log((M.P.clock.ms / 1000).toFixed(1), s); };
M.start(); const t0 = Date.now(), N = +mins * 60000; for (let i = 0; i < N; i++) { M.tick(); if (i % 16 === 0) M.frame(); for (const b of M.P.balls) if (!(Math.abs(b.x) < 5000)) { console.log('NaN ball', b); process.exit(1); } }
M.R.botreport(); console.log('simulated', mins, 'min in', ((Date.now() - t0) / 1000).toFixed(1), 's');
