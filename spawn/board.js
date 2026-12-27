// The shared high scores: the best ten of everyone who plays, by Spawn name. The game asks and posts here; the rows live in the game's database, one for each player.
export const board = { rows: [], mine: null, ready: false, failed: false };
let ask = true, asked = -99, wait = 0, job = null, kind = '', since = 0, post = null;
export const refresh = () => { if (time.now - asked > 20) ask = true; }; // ask again, unless the list is fresh
export const best = (score) => { score = Math.floor(+score || 0); if (score > 0 && score > (post || 0)) post = Math.min(999999999999990, score); }; // a finished game's score: it goes up when the board holds less
function take(text) {
  const l = JSON.parse(text || '[]'); if (!Array.isArray(l)) throw Error('rows');
  board.rows = l.map((r) => ({ rank: +r.rank, name: String(r.name ?? ''), score: +r.score || 0, mine: !!+r.mine }));
  board.mine = board.rows.find((r) => r.mine) || null; board.ready = true; board.failed = false;
}
export function boardStep() {
  if (!me) return;
  if (job) {
    const p = job[kind];
    if (p?.done) { try { take(p.rows); wait = 0; } catch (e) { console.warn('scores', e.message); board.failed = true; wait = time.now + 20; } destroy(job); job = null; asked = time.now; }
    else if (p?.error || time.now - since > 20) { console.warn('scores', p?.error || 'no answer'); board.failed = !board.ready; wait = time.now + 20; ask = true; destroy(job); job = null; }
    return;
  }
  if (time.now < wait) return;
  if (board.ready && post && me.name && post > (board.mine?.score || 0)) { kind = 'scorePost'; job = spawn({ scorePost: { name: me.name, score: String(post), at: String(Date.now()) }, player: me }); post = null; }
  else if (ask) { ask = false; kind = 'scoreRead'; job = spawn({ scoreRead: {}, player: me }); }
  else return;
  since = time.now;
}
