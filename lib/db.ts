import Database from 'better-sqlite3'
import path from 'path'
import crypto from 'crypto'

const dbPath = path.join(process.cwd(), 'data.db')
const db = new Database(dbPath)

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS block_requests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    usn TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    reason TEXT NOT NULL,
    file_url TEXT,
    file_id TEXT,
    status TEXT DEFAULT 'Submitted',
    revoke_date TEXT,
    super_admin_decision TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    author TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    request_id TEXT,
    FOREIGN KEY (request_id) REFERENCES block_requests(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    request_id TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES block_requests(id)
  );

  CREATE TABLE IF NOT EXISTS student_blocks (
    id TEXT PRIMARY KEY,
    usn TEXT NOT NULL,
    email TEXT NOT NULL,
    blocked_until DATETIME NOT NULL,
    reason TEXT,
    request_id TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES block_requests(id)
  );

  CREATE TABLE IF NOT EXISTS files (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_data BLOB NOT NULL,
    uploaded_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`)

// Insert default settings if they don't exist
const defaultSettings = [
  { key: 'admin_email', value: 'admin@example.com' },
  { key: 'super_admin_email', value: 'superadmin@example.com' },
]

const checkSetting = db.prepare('SELECT key FROM settings WHERE key = ?')
const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)')

defaultSettings.forEach(({ key, value }) => {
  if (!checkSetting.get(key)) {
    insertSetting.run(key, value)
  }
})

// Note: Initial admin user should be created via /api/setup route
// This ensures proper password hashing with bcrypt

export default db
