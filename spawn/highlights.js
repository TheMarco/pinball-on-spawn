// The cabinet runs on this device. Read its event totals after the frame;
// never intervene in scoring or pause a live ball.
import { R } from './game/machine.js';
import { board } from './board.js';
const events = [
  [43, 'The last invention', 'singularity'],
  [42, 'I reached the Singularity'],
  [37, 'Super jackpot down the middle', 'superJack'],
  [36, 'Multiballs stacked. Double jackpots!'],
  [51, 'Jackpot under glass', 'underGlass'],
  [41, 'Hard Takeoff'], [40, 'The Swarm is loose'],
  [39, 'Self-improvement multiball'], [48, 'Training Run multiball', 'training'],
  [15, 'Stage complete', 'stageClear'], [45, 'Beat the mini game', 'miniWin'],
  [33, 'Same player shoots again', 'extraBall'], [32, 'Saved by the guardrail'],
  [34, 'Nailed the skill shot', 'skillShot'], [38, 'Jackpot!'], [30, 'Matched the last two digits']
];
const seen = new Array(64).fill(0), earned = new Set();
let lastLoop = null, bonus = false, live = false, peak = 0, record = 0;
function award(name) {
  if (!name || earned.has(name)) return;
  for (const t of having('under','player','ribbons')) {
    if (t.player !== me) continue;
    if (!t.ribbons[name]) t.ribbons[name] = true;
    earned.add(name);
    return;
  }
}
export function highlights() {
  if (!me || R.botmode) return;
  let caption = '';
  if (lastLoop !== null && R.loopbest > lastLoop) {
    caption = `Banked ${R.loopbest} laps for a new Loop record`;
    award('loopBank');
  }
  lastLoop = R.loopbest;
  for (const [id, title, key] of events) {
    const value = Number(R.botc[id]) || 0;
    if (value > seen[id]) { award(key); if (!caption) caption = title; }
    seen[id] = value;
  }
  if (R.ingame) {
    if (!live) { peak = 0; page.breather(0); }
    const points = Number(R.f(R.kscore)) || 0;
    if (points >= R.replayat && peak < R.replayat) { award('replay'); caption ||= '250 million on the dial'; }
    peak = Math.max(peak, points);
  }
  if (R.bonon && !bonus) page.breather(3);
  if (!R.bonon && bonus && R.ingame) page.breather(0);
  if (live && !R.ingame) {
    const best = Math.max(peak, ...Array.from({length: R.players}, (_, i) => +R.p[i][R.kscore] || 0));
    const previous = Math.max(record, board.mine?.score || 0);
    if (previous > 0 && best > previous) caption ||= `New personal best: ${Math.floor(best).toLocaleString('en-US')}`;
    record = Math.max(record, best);
    if (best >= R.replayat) award('replay');
    page.breather(8);
  }
  bonus = !!R.bonon; live = !!R.ingame;
  if (caption) page.moment(caption, 10, 8);
}
