// Test only: put in place of spawn/dev.js by game/play.mjs when BOT is set, and taken out again when it ends.
import { host } from "./game/machine.js";
if ("__MODE__" !== "off") host.params = ["", "bot", "__MODE__", "__SCENE__", "1.5", "1"]; const FREE = __FREE__; host.log = (...a) => console.log("BOT " + a.join(" "));
let n = 0, t0 = 0, worst = 0, last = 0;
const seen = {}; const flag = (k, v) => { if (v && !seen[k]) console.log('EVENT ' + k); seen[k] = !!v; };
export const dev = (G, now) => { const R = G.R; if (FREE) G.V.cam.free = { at: FREE.slice(0, 3), pitch: FREE[3], yaw: FREE[4], fov: FREE[5] }; flag('laton', R.laton); flag('vidon', R.vidon); flag('gmend', R.vidon && R.gmend > 0); if (!R.vidon || !(R.gmend > 0)) seen.gmend = false; flag('mb', G.P.balls.length > 4); flag('over', seen.game && !R.ingame); flag('game', R.ingame); if (last) worst = Math.max(worst, now - last); last = now; n++; if (!t0) t0 = now; if (now - t0 >= 5) { console.log("FPS " + (n / (now - t0)).toFixed(1) + " worst " + (worst * 1000).toFixed(0) + "ms balls " + G.P.balls.length); n = 0; t0 = now; worst = 0; } };
