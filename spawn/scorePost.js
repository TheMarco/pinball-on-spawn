// One row a player: a better score replaces the old one, and the name follows a rename. Scores pass as text: they outgrow 32 bits.
export const schema = { name: 'text', score: 'text', at: 'text', rows: 'text', done: 'bool', error: 'text' };
export const job = { sql: [
  "INSERT INTO scores (player, name, score, at) VALUES ({me}, {name}, CAST({score} AS INTEGER), CAST({at} AS INTEGER)) ON CONFLICT (player) DO UPDATE SET name = excluded.name, at = CASE WHEN excluded.score > score THEN excluded.at ELSE at END, score = MAX(score, excluded.score)",
  "SELECT rank, name, score, mine FROM (SELECT ROW_NUMBER() OVER (ORDER BY score DESC, at, player) AS rank, name, CAST(score AS TEXT) AS score, player = {me} AS mine FROM scores) WHERE rank <= 10 OR mine ORDER BY rank LIMIT 11",
] };
