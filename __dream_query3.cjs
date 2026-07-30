const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync('C:/Users/Fortuna/.local/share/mimocode/mimocode.db', {readOnly: true});

// Check message schema
const cols = db.prepare("PRAGMA table_info(message)").all();
console.log("=== Message columns ===");
console.log(JSON.stringify(cols, null, 2));

// Sample a user message to see data structure
const sample = db.prepare("SELECT data FROM message WHERE json_extract(data, '$.role') = 'user' LIMIT 1").get();
console.log("\n=== Sample user message data ===");
console.log(sample.data.substring(0, 500));

// Check part table
const partCols = db.prepare("PRAGMA table_info(part)").all();
console.log("\n=== Part columns ===");
console.log(JSON.stringify(partCols, null, 2));

db.close();
