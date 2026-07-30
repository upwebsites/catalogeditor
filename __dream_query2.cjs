const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Search for user messages containing rule-like keywords
const keywords = ['sempre', 'mai', 'ricorda', 'regola', 'decisione', 'preferisco', 'voglio che', 'non voglio', 'no emoji', 'semplicit', 'autenticit'];

for (const kw of keywords) {
  const rows = db.prepare(
    "SELECT m.session_id, substr(json_extract(m.data, '$.content'), 1, 200) as preview FROM message m WHERE json_extract(m.data, '$.role') = 'user' AND json_extract(m.data, '$.content') LIKE ? ORDER BY m.time_created DESC LIMIT 5"
  ).all(`%${kw}%`);
  if (rows.length > 0) {
    console.log(`\n=== Keyword: "${kw}" ===`);
    for (const r of rows) {
      console.log(`  [${r.session_id}]: ${r.preview.replace(/\n/g, ' ')}`);
    }
  }
}

db.close();
