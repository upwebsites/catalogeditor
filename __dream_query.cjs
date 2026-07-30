const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// List all non-checkpoint-writer sessions, newest first
const sessions = db.prepare(
  "SELECT s.id, s.title, datetime(s.time_created/1000, 'unixepoch') as dt FROM session s WHERE s.title NOT LIKE 'checkpoint-writer%' ORDER BY s.time_created DESC LIMIT 30"
).all();
console.log("=== SESSIONS ===");
console.log(JSON.stringify(sessions, null, 2));

// Count messages per session for recent work sessions
for (const s of sessions.slice(0, 10)) {
  const userCount = db.prepare(
    "SELECT COUNT(*) as cnt FROM message WHERE session_id = ? AND json_extract(data, '$.role') = 'user'"
  ).get(s.id);
  const asstCount = db.prepare(
    "SELECT COUNT(*) as cnt FROM message WHERE session_id = ? AND json_extract(data, '$.role') = 'assistant'"
  ).get(s.id);
  console.log(`  ${s.id} (${s.title}): ${userCount.cnt} user / ${asstCount.cnt} assistant msgs`);
}

db.close();
