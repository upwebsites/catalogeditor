const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Get all user messages from the Catalog Editor React/Vite session
const sessionId = 'ses_07c35e2a5ffezHJIFxnKE171Yj';
const userMsgs = db.prepare(`
  SELECT m.id, substr(json_extract(p.data, '$.text'), 1, 500) as preview
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'user'
    AND json_extract(p.data, '$.type') = 'text'
  ORDER BY m.time_created
`).all(sessionId);

console.log(`=== User messages in Catalog Editor session (${userMsgs.length}) ===`);
for (const m of userMsgs) {
  console.log(`  [${m.id}]: ${m.preview.replace(/\n/g, ' ').trim()}`);
  console.log();
}

// Get file write operations from this session
const writes = db.prepare(`
  SELECT substr(json_extract(p.data, '$.state.output'), 1, 300) as output
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'assistant'
    AND json_extract(p.data, '$.tool') IN ('write', 'edit')
  ORDER BY m.time_created
  LIMIT 10
`).all(sessionId);

console.log(`\n=== Write/Edit tool calls (${writes.length}) ===`);
for (const w of writes) {
  console.log(`  ${w.output.replace(/\n/g, ' ').trim()}`);
}

// Check ses_0814c8b99ffe (Explore b2b-main) for Unify design guidelines
const ses2 = 'ses_0814c8b99ffecYL1J2empA531F';
const userMsgs2 = db.prepare(`
  SELECT substr(json_extract(p.data, '$.text'), 1, 800) as preview
  FROM message m
  JOIN part p ON p.message_id = m.id
  WHERE m.session_id = ?
    AND json_extract(m.data, '$.role') = 'user'
    AND json_extract(p.data, '$.type') = 'text'
  ORDER BY m.time_created
`).all(ses2);

console.log(`\n=== User messages in Explore b2b-main session (${userMsgs2.length}) ===`);
for (const m of userMsgs2) {
  console.log(`  ${m.preview.replace(/\n/g, ' ').trim()}`);
  console.log();
}

db.close();
