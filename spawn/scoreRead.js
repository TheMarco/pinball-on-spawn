// Asks for the best ten and the asking player's own row.
export const schema = { rows: 'text', done: 'bool', error: 'text' };
export const job = { sql: "SELECT rank, name, score, mine FROM (SELECT ROW_NUMBER() OVER (ORDER BY score DESC, at, player) AS rank, name, CAST(score AS TEXT) AS score, player = {me} AS mine FROM scores) WHERE rank <= 10 OR mine ORDER BY rank LIMIT 11" };
