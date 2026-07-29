import { createClient } from '@libsql/client'

// Initialize Turso client
const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:data.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
})

// Initialize tables
async function initializeTables() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS block_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      usn TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      reason TEXT NOT NULL,
      file_url TEXT,
      file_id TEXT,
      github_url TEXT,
      github_screenshot_id TEXT,
      coding_platform TEXT,
      coding_profile_url TEXT,
      coding_screenshot_id TEXT,
      skills TEXT,
      resume_id TEXT,
      coding_plan TEXT,
      placement_commitment TEXT,
      status TEXT DEFAULT 'Submitted',
      revoke_date TEXT,
      super_admin_decision TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Migration logic for existing databases
  const newColumns = [
    'github_url TEXT',
    'github_screenshot_id TEXT',
    'coding_platform TEXT',
    'coding_profile_url TEXT',
    'coding_screenshot_id TEXT',
    'skills TEXT',
    'resume_id TEXT',
    'coding_plan TEXT',
    'placement_commitment TEXT'
  ]

  for (const colDef of newColumns) {
    try {
      await db.execute(`ALTER TABLE block_requests ADD COLUMN ${colDef};`)
    } catch {
      // Column already exists
    }
  }

  await db.execute(`
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      author TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      request_id TEXT,
      FOREIGN KEY (request_id) REFERENCES block_requests(id)
    );
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      performed_by TEXT NOT NULL,
      request_id TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (request_id) REFERENCES block_requests(id)
    );
  `)

  await db.execute(`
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
  `)

  await db.execute(`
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
  `)

  await db.execute(`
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

  for (const { key, value } of defaultSettings) {
    const result = await db.execute({
      sql: 'SELECT key FROM settings WHERE key = ?',
      args: [key]
    })

    if (result.rows.length === 0) {
      await db.execute({
        sql: 'INSERT INTO settings (key, value) VALUES (?, ?)',
        args: [key, value]
      })
    }
  }
}

// Initialize tables on module load
initializeTables().catch(console.error)

export default db
