const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Check for any write operations in the most recent B2B main site sessions
// ses_0814c8b99ffe - Explore b2b-main
const ses = 'ses_0814c8b99ffecYL1J2empA531F';
const writes = db.prepare(`
  SELECT json_extract(p.data, '$.tool') as tool,
         substr(json_extract(p.data, '$.state.input'), 1, 400) as input_preview
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'assistant'
    AND json_extract(p.data, '$.tool') IN ('write', 'edit')
  ORDER BY m.time_created
  LIMIT 20
`).all(ses);

console.log(`=== Write/Edit operations in Explore b2b-main (${writes.length}) ===`);
for (const w of writes) {
  console.log(`  [${w.tool}]: ${w.input_preview.replace(/\n/g, ' ').trim()}`);
}

// Check for recent file operations on the b2b-main project
// Look at the Unify redesign session writes
const ses2 = 'ses_0814c8b99ffecYL1J2empA531F';
const allWrites = db.prepare(`
  SELECT json_extract(p.data, '$.tool') as tool,
         substr(json_extract(p.data, '$.state.input'), 1, 500) as input_preview
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'assistant'
    AND json_extract(p.data, '$.tool') = 'write'
  ORDER BY m.time_created
`).all(ses2);

console.log(`\n=== All writes in Explore b2b-main (${allWrites.length}) ===`);
for (const w of allWrites) {
  const pathMatch = w.input_preview.match(/file_path['":\s]+([^\s'"]+)/);
  const path = pathMatch ? pathMatch[1] : 'unknown';
  console.log(`  ${path}`);
}

// Check ses_090f36f91ffe for write operations too
const ses3 = 'ses_090f36f91ffehjKsPa7i00hYc9';
const writes3 = db.prepare(`
  SELECT json_extract(p.data, '$.tool') as tool,
         substr(json_extract(p.data, '$.state.input'), 1, 500) as input_preview
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'assistant'
    AND json_extract(p.data, '$.tool') = 'write'
  ORDER BY m.time_created
`).all(ses3);

console.log(`\n=== Writes in Panorama redesign (${writes3.length}) ===`);
for (const w of writes3) {
  const pathMatch = w.input_preview.match(/file_path['":\s]+([^\s'"]+)/);
  const path = pathMatch ? pathMatch[1] : 'unknown';
  console.log(`  ${path}`);
}

db.close();
