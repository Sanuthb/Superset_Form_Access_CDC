import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'data.db')
const db = new Database(dbPath)

// Disable foreign key checks
db.pragma('foreign_keys = OFF');

db.exec(`
  DROP TABLE IF EXISTS audit_logs;
  DROP TABLE IF EXISTS block_requests;
  DROP TABLE IF EXISTS comments;
`);

// Re-enable them
db.pragma('foreign_keys = ON');