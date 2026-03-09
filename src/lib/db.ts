import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

export async function getDb() {
  if (db) return db;
  db = await Database.load('sqlite:incent.db');
  await initDb(db);
  return db;
}

async function initDb(db: Database) {
  // Tasks Table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      recurrence TEXT NOT NULL,
      created_at TEXT NOT NULL,
      active INTEGER DEFAULT 1
    )
  `);

  // Task Logs Table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS task_logs (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      date TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      penalty_applied REAL DEFAULT 0,
      miss_streak INTEGER DEFAULT 0,
      FOREIGN KEY (task_id) REFERENCES tasks(id)
    )
  `);

  // Journal Entries Table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL UNIQUE,
      content TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Daily Balance Table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS daily_balance (
      date TEXT PRIMARY KEY,
      starting_balance REAL DEFAULT 200,
      earned REAL DEFAULT 0,
      penalties REAL DEFAULT 0,
      total REAL DEFAULT 200
    )
  `);

  // Settings Table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Initialize default settings if not exists
  const settings = [
    ['daily_allowance', '200'],
    ['task_reward', '50'],
    ['penalty_amount', '10'],
    ['weekly_bonus', '100'],
    ['streak_bonus', '150'],
    ['streak_target_days', '7'],
    ['streak_count', '0'],
    ['streak_accumulated_reward', '0'],
    ['user_name', 'User'],
    ['user_pfp', ''],
    ['onboarding_completed', '0']
  ];

  for (const [key, value] of settings) {
    await db.execute(
      'INSERT OR IGNORE INTO settings (key, value) VALUES ($1, $2)',
      [key, value]
    );
  }
}
