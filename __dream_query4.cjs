const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Check part data structure
const samplePart = db.prepare("SELECT data FROM part LIMIT 1").get();
console.log("=== Sample part data ===");
console.log(samplePart.data.substring(0, 600));

// Now search for user text parts containing rule-like keywords
// Parts are linked to messages - need to join
const queries = [
  ["non voglio", "%non voglio%"],
  ["semplicita", "%semplicit%"],
  ["autenticita", "%autenticit%"],
  ["emoji", "%emoji%"],
  ["sempre", "%sempre%"],
  ["wordpress", "%WordPress%"],
  ["statico", "%statico%"],
  ["creativo", "%creativ%"],
];

for (const [label, pattern] of queries) {
  const rows = db.prepare(`
    SELECT m.session_id, s.title as session_title, substr(json_extract(p.data, '$.text'), 1, 300) as preview
    FROM part p
    JOIN message m ON p.message_id = m.id
    JOIN session s ON m.session_id = s.id
    WHERE json_extract(p.data, '$.type') = 'text'
      AND json_extract(m.data, '$.role') = 'user'
      AND json_extract(p.data, '$.text') LIKE ?
    ORDER BY m.time_created DESC
    LIMIT 5
  `).all(pattern);
  if (rows.length > 0) {
    console.log(`\n=== "${label}" (${rows.length} results) ===`);
    for (const r of rows) {
      const title = r.session_title ? r.session_title.substring(0, 40) : r.session_id;
      console.log(`  [${title}]: ${r.preview.replace(/\n/g, ' ').trim()}`);
    }
  }
}

db.close();
