const Database = require("better-sqlite3");
const path = require("path");


const db = new Database(path.join(__dirname, "paylink.db"));


db.pragma("journal_mode = WAL");

// Creates 2 tables, links and payments
db.exec(`
  CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    link_id TEXT NOT NULL,
    mpesa_receipt TEXT,
    transaction_date TEXT,
    phone_number TEXT,
    amount REAL,
    status TEXT DEFAULT 'pending',
    raw_callback TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (link_id) REFERENCES links(id)
  );
`);

module.exports = db;