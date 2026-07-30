const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Search for specific user statements about catalog editor preferences and recent decisions
const queries = [
  ["parser", "%parser%LO%DOPO%"],
  ["pannello wordpress", "%pannello%wordpress%"],
  ["editor cataloghi prompt", "%Ecco il prompt completo per generare il Catalog Editor%"],
  ["pannello controllo", "%pannello di controllo%"],
  ["dark theme always", "%tema scuro%SEMPRE%"],
  ["creatiiiivo", "%Creativoooo%"],
  ["ventaglio", "%ventaglio%"],
  ["menu tab", "%tab a destra%"],
  ["layout asimmetrico", "%asimmetrico%"],
  ["form contatti", "%formspree%"],
  ["metro UI guidelines", "%Metro UI%linee guida%"],
  ["no frivoli", "%frivoli%professionale%"],
];

for (const [label, pattern] of queries) {
  const rows = db.prepare(`
    SELECT m.session_id, s.title as session_title, substr(json_extract(p.data, '$.text'), 1, 400) as preview
    FROM part p
    JOIN message m ON p.message_id = m.id
    JOIN session s ON m.session_id = s.id
    WHERE json_extract(p.data, '$.type') = 'text'
      AND json_extract(m.data, '$.role') = 'user'
      AND json_extract(p.data, '$.text') LIKE ?
    ORDER BY m.time_created DESC
    LIMIT 3
  `).all(pattern);
  if (rows.length > 0) {
    console.log(`\n=== "${label}" (${rows.length} results) ===`);
    for (const r of rows) {
      const title = r.session_title ? r.session_title.substring(0, 50) : r.session_id;
      console.log(`  [${title}]: ${r.preview.replace(/\n/g, ' ').trim()}`);
    }
  }
}

// Also check what the Catalog Editor prompt said about layout
const promptRows = db.prepare(`
  SELECT substr(json_extract(p.data, '$.text'), 1, 1500) as preview
  FROM part p
  JOIN message m ON p.message_id = m.id
  WHERE json_extract(p.data, '$.type') = 'text'
    AND json_extract(m.data, '$.role') = 'user'
    AND json_extract(p.data, '$.text') LIKE '%Ecco il prompt completo per generare il Catalog Editor%'
  LIMIT 1
`).all();
if (promptRows.length > 0) {
  console.log(`\n=== Full Catalog Editor Prompt ===`);
  console.log(promptRows[0].preview);
}

db.close();
